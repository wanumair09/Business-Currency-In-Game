const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import the Database Connection
const db = require('./database/db'); 
const upload = require('./middleware/upload');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// --- DB Health Check Route ---
app.get('/api/health', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT NOW() AS currentTime');
        res.json({ status: 'Online', database: 'Connected', time: rows[0].currentTime });
    } catch (error) {
        res.status(500).json({ status: 'Error', message: 'Database disconnected' });
    }
});
// --- NEW: User Registration Route ---
// --- NEW: User Registration Route ---
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        // 1. Check if email already exists
        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Email is already in use.' });
        }

        // 2. Encrypt the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Save to database (Notice we changed it to password_hash here!)
        await db.query('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hashedPassword]);
        
        res.status(201).json({ success: true, message: 'Account created successfully!' });
    } catch (error) {
        console.error('❌ Reg Error:', error);
        res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
});

// --- NEW: User Login Route ---
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        // 1. Find the user
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        const user = users[0];

        // 2. Check if the password matches (Notice we use user.password_hash here!)
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        // 3. Success! Send back the user data
        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                wallet: user.wallet_balance
            }
        });
    } catch (error) {
        console.error('❌ Login Error:', error);
        res.status(500).json({ success: false, message: 'Server error during login.' });
    }
});
// --- NEW: Save Order to MySQL Route ---
app.post('/api/orders/create', async (req, res) => {
    // 1. Extract userId from req.body
    const { userId, game, playerId, item, price, paymentMethod } = req.body;
    
    // Generate a random transaction ID
    const transactionId = 'TXN-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    
    try {
        // 2. Add user_id to the database query
        await db.query(
            'INSERT INTO orders (transaction_id, user_id, game_name, player_id, item_name, amount, payment_method, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [transactionId, userId, game, playerId, item, parseFloat(price.replace('RM ', '')), paymentMethod, 'PENDING']
        );
        
        res.status(201).json({ success: true, transactionId: transactionId });
    } catch (error) {
        console.error('❌ Order Creation Error:', error);
        res.status(500).json({ success: false, message: 'Failed to create order.' });
    }
});
// --- NEW: Fetch Game & Packages Route ---
app.get('/api/games/:id', async (req, res) => {
    const gameId = req.params.id;

    try {
        // 1. Get the game details
        const [games] = await db.query('SELECT * FROM games WHERE id = ?', [gameId]);
        
        if (games.length === 0) {
            return res.status(404).json({ success: false, message: 'Game not found.' });
        }
        
        const gameData = games[0];

        // 2. Get the pricing packages for this game
        const [packages] = await db.query('SELECT * FROM packages WHERE game_id = ? ORDER BY price ASC', [gameId]);

        // 3. Format the data to match what our frontend expects
        const formattedGame = {
            name: gameData.name,
            publisher: gameData.publisher,
            image: gameData.image_url,
            idLabel: gameData.id_label,
            packages: packages.map(pkg => ({
                item: pkg.item_name,
                price: `RM ${parseFloat(pkg.price).toFixed(2)}`, // <--- FIXED!
                popular: pkg.is_popular === 1 
            }))
        };

        // 4. Send it back!
        res.status(200).json({
            success: true,
            game: formattedGame
        });

    } catch (error) {
        console.error('❌ Database Fetch Error:', error);
        res.status(500).json({ success: false, message: 'Server failed to fetch products.' });
    }
});
// --- NEW: Generate QR & Fetch Order Route ---
app.get('/api/payments/qr/:txnId', async (req, res) => {
    const txnId = req.params.txnId;

    try {
        // 1. Find the exact order in the MySQL database
        const [orders] = await db.query('SELECT * FROM orders WHERE transaction_id = ?', [txnId]);
        
        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: 'Transaction not found.' });
        }
        
        const order = orders[0];

        // 2. Generate a mock payment payload string 
        // (In production, you get this exact string from your payment gateway)
        const qrPayload = `NEXUS-PAY-${order.transaction_id}-RM${order.amount}-MY`;

        // 3. Send the data back to the frontend to be drawn
        res.status(200).json({
            success: true,
            order: {
                transactionId: order.transaction_id,
                amount: order.amount,
                game: order.game_name,
                item: order.item_name,
                method: order.payment_method
            },
            qrString: qrPayload
        });

    } catch (error) {
        console.error('❌ Database Fetch Error:', error);
        res.status(500).json({ success: false, message: 'Server failed to load payment details.' });
    }
});
// --- NEW: Upload Receipt Route ---
app.post('/api/upload/receipt', upload.single('receipt'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file provided.' });
        }

        // The file is successfully saved by Multer!
        // Now, we generate the URL so the frontend knows where to find it.
        const fileUrl = `/uploads/receipts/${req.file.filename}`;

        console.log(`✅ [File Uploaded] ${fileUrl}`);

        res.status(200).json({
            success: true,
            message: 'Receipt uploaded successfully',
            url: fileUrl
        });

    } catch (error) {
        console.error('❌ Upload Error:', error);
        res.status(500).json({ success: false, message: 'Server failed to process upload.' });
    }
});
// --- NEW: Get All Orders Route ---
app.get('/api/orders', async (req, res) => {
    try {
        // Order by created_at DESC so the newest orders appear at the top!
        const [orders] = await db.query('SELECT * FROM orders ORDER BY created_at DESC');
        
        res.status(200).json({
            success: true,
            orders: orders
        });
    } catch (error) {
        console.error('❌ Database Fetch Error:', error);
        res.status(500).json({ success: false, message: 'Failed to load orders.' });
    }
});
// --- NEW: Get All Games Route (For Catalog Page) ---
app.get('/api/games', async (req, res) => {
    try {
        const [games] = await db.query('SELECT * FROM games ORDER BY name ASC');
        
        res.status(200).json({
            success: true,
            games: games
        });
    } catch (error) {
        console.error('❌ Database Fetch Error:', error);
        res.status(500).json({ success: false, message: 'Failed to load games catalog.' });
    }
});
// --- NEW: Update User Profile Route ---
app.put('/api/users/update', async (req, res) => {
    const { id, name, password } = req.body;
    
    try {
        if (password) {
            // If they typed a new password, encrypt it and update both name & password
            const hashedPassword = await bcrypt.hash(password, 10);
            await db.query('UPDATE users SET name = ?, password_hash = ? WHERE id = ?', [name, hashedPassword, id]);
        } else {
            // If the password field is blank, ONLY update the name
            await db.query('UPDATE users SET name = ? WHERE id = ?', [name, id]);
        }

        // Fetch the updated user data to send back to the frontend
        const [users] = await db.query('SELECT id, name, email, wallet_balance FROM users WHERE id = ?', [id]);
        
        res.status(200).json({ 
            success: true, 
            message: 'Profile updated successfully!', 
            user: users[0] 
        });
    } catch (error) {
        console.error('❌ Update Error:', error);
        res.status(500).json({ success: false, message: 'Failed to update profile.' });
    }
});
// --- NEW: Admin Update Order Status Route ---
app.put('/api/orders/update-status', async (req, res) => {
    const { transactionId, status } = req.body;
    
    try {
        await db.query('UPDATE orders SET status = ? WHERE transaction_id = ?', [status, transactionId]);
        
        res.status(200).json({ 
            success: true, 
            message: `Order ${transactionId} is now ${status}!` 
        });
    } catch (error) {
        console.error('❌ Admin Update Error:', error);
        res.status(500).json({ success: false, message: 'Failed to update order status.' });
    }
});
// --- NEW: Get Orders for a Specific User ---
app.get('/api/users/:userId/orders', async (req, res) => {
    try {
        const [orders] = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.params.userId]);
        
        res.status(200).json({ success: true, orders: orders });
    } catch (error) {
        console.error('❌ User Orders Fetch Error:', error);
        res.status(500).json({ success: false, message: 'Failed to load user orders.' });
    }
});
// --- NEW: Admin Add New Game Route ---
app.post('/api/games/add', async (req, res) => {
    const { id, name, publisher, image_url, id_label } = req.body;
    
    // Simple validation
    if (!id || !name || !publisher || !image_url || !id_label) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    try {
        // Check if the game ID already exists
        const [existing] = await db.query('SELECT * FROM games WHERE id = ?', [id]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Game ID already exists.' });
        }

        // Insert into database
        await db.query(
            'INSERT INTO games (id, name, publisher, image_url, id_label) VALUES (?, ?, ?, ?, ?)', 
            [id, name, publisher, image_url, id_label]
        );
        
        res.status(201).json({ success: true, message: `${name} added to catalog successfully!` });
    } catch (error) {
        console.error('❌ Admin Add Game Error:', error);
        res.status(500).json({ success: false, message: 'Failed to add game to database.' });
    }
});
// --- NEW: Admin Get All Users Route ---
app.get('/api/users', async (req, res) => {
    try {
        // Fetch everyone, ordered by newest first. Notice we DO NOT select the password column!
        const [users] = await db.query('SELECT id, name, email, wallet_balance, created_at FROM users ORDER BY created_at DESC');
        
        res.status(200).json({
            success: true,
            users: users
        });
    } catch (error) {
        console.error('❌ Admin Fetch Users Error:', error);
        res.status(500).json({ success: false, message: 'Failed to load users database.' });
    }
});
// --- NEW: Saved Game IDs Routes ---

// 1. Get all saved IDs for a specific user
app.get('/api/users/:userId/saved-ids', async (req, res) => {
    try {
        const [ids] = await db.query('SELECT * FROM saved_ids WHERE user_id = ? ORDER BY created_at DESC', [req.params.userId]);
        res.status(200).json({ success: true, savedIds: ids });
    } catch (error) {
        console.error('❌ Fetch IDs Error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch saved IDs.' });
    }
});

// 2. Add a new saved ID
app.post('/api/users/saved-ids/add', async (req, res) => {
    const { userId, gameName, playerId } = req.body;
    try {
        await db.query('INSERT INTO saved_ids (user_id, game_name, player_id) VALUES (?, ?, ?)', [userId, gameName, playerId]);
        res.status(201).json({ success: true, message: 'Game ID saved successfully!' });
    } catch (error) {
        console.error('❌ Add ID Error:', error);
        res.status(500).json({ success: false, message: 'Failed to save ID.' });
    }
});

// 3. Delete a saved ID
app.delete('/api/users/saved-ids/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM saved_ids WHERE id = ?', [req.params.id]);
        res.status(200).json({ success: true, message: 'ID deleted successfully!' });
    } catch (error) {
        console.error('❌ Delete ID Error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete ID.' });
    }
});
// --- NEW: Customer Support Bot Route ---
app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    
    // Default reply if the bot doesn't understand
    let botReply = "I am the Nexus Bot! 🤖 Try asking me about 'refunds', 'delivery', or 'payment methods'. If you need a real person, type 'agent'.";
    
    // Keyword matching logic
    const msg = message.toLowerCase();
    
    if (msg.includes('refund')) {
        botReply = "Refunds typically take 3-7 business days to process back to your original payment method. Please check our Refund Policy page for more details!";
    } else if (msg.includes('delivery') || msg.includes('time') || msg.includes('long')) {
        botReply = "Most top-ups are instant! ⚡ However, server delays can sometimes push this to 5-10 minutes. If it has been longer, type 'agent' to speak with support.";
    } else if (msg.includes('payment') || msg.includes('pay')) {
        botReply = "We currently accept DuitNow QR, TNG eWallet, GrabPay, and FPX Online Banking! 💳";
    } else if (msg.includes('agent') || msg.includes('human') || msg.includes('help')) {
        botReply = "I am transferring you to a human agent now... 👨‍💻 (Please note: Live agents are available from 9 AM to 10 PM MYT).";
    }

    // Add a slight 1-second delay so it feels like the bot is "typing"
    setTimeout(() => {
        res.status(200).json({ success: true, reply: botReply });
    }, 1000);
});
// --- NEW: Track Single Order Route ---
app.get('/api/orders/track/:txnId', async (req, res) => {
    try {
        const [order] = await db.query('SELECT * FROM orders WHERE transaction_id = ?', [req.params.txnId]);
        
        if (order.length === 0) {
            return res.status(404).json({ success: false, message: 'Transaction not found.' });
        }
        
        res.status(200).json({ success: true, order: order[0] });
    } catch (error) {
        console.error('❌ Track Order Error:', error);
        res.status(500).json({ success: false, message: 'Database connection error.' });
    }
});
// --- NEW: Reload User Wallet Route ---
app.post('/api/users/reload-wallet', async (req, res) => {
    const { userId, amount, method } = req.body;
    
    // Safety check: Make sure the amount is a valid number greater than 0
    const reloadAmount = parseFloat(amount);
    if (!userId || isNaN(reloadAmount) || reloadAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid reload amount.' });
    }

    try {
        // 1. Add the money to the user's wallet in the database
        await db.query(
            'UPDATE users SET wallet_balance = wallet_balance + ? WHERE id = ?', 
            [reloadAmount, userId]
        );
        
        // 2. Fetch the newly updated balance to send back to the frontend
        const [users] = await db.query('SELECT wallet_balance FROM users WHERE id = ?', [userId]);
        
        res.status(200).json({ 
            success: true, 
            message: `RM ${reloadAmount.toFixed(2)} added successfully!`,
            newBalance: users[0].wallet_balance
        });
    } catch (error) {
        console.error('❌ Wallet Reload Error:', error);
        res.status(500).json({ success: false, message: 'Database failed to process reload.' });
    }
});
// --- NEW: Get User Wallet Balance ---
app.get('/api/users/:id/wallet', async (req, res) => {
    try {
        const [users] = await db.query('SELECT wallet_balance FROM users WHERE id = ?', [req.params.id]);
        if (users.length > 0) {
            res.status(200).json({ success: true, balance: users[0].wallet_balance });
        } else {
            res.status(404).json({ success: false });
        }
    } catch (error) {
        res.status(500).json({ success: false });
    }
});
// --- NEW: Admin Analytics Route ---
app.get('/api/admin/analytics', async (req, res) => {
    try {
        // 1. Calculate Total Revenue (Only from PAID or COMPLETED orders)
        const [revResult] = await db.query("SELECT SUM(amount) as total FROM orders WHERE status IN ('COMPLETED', 'PAID')");
        const totalRevenue = revResult[0].total || 0;

        // 2. Count Total Orders
        const [ordersResult] = await db.query("SELECT COUNT(*) as count FROM orders");
        const totalOrders = ordersResult[0].count;

        // 3. Count Pending Orders (Orders waiting for approval)
        const [pendingResult] = await db.query("SELECT COUNT(*) as count FROM orders WHERE status = 'PENDING'");
        const pendingOrders = pendingResult[0].count;

        // 4. Group Revenue by Game (For our Chart!)
        const [gameStats] = await db.query("SELECT game_name, SUM(amount) as revenue, COUNT(*) as count FROM orders WHERE status IN ('COMPLETED', 'PAID') GROUP BY game_name");

        res.status(200).json({
            success: true,
            totalRevenue,
            totalOrders,
            pendingOrders,
            gameStats
        });
    } catch (error) {
        console.error('❌ Analytics Error:', error);
        res.status(500).json({ success: false, message: 'Database failed to fetch analytics.' });
    }
});
// --- NEW: Admin Payment Logs Route ---
app.get('/api/admin/payments', async (req, res) => {
    try {
        // Fetch the 50 most recent transactions
        const [payments] = await db.query("SELECT transaction_id, created_at, payment_method, amount, status FROM orders ORDER BY created_at DESC LIMIT 50");
        res.status(200).json({ success: true, payments });
    } catch (error) {
        console.error('❌ Fetch Payments Error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch payment logs.' });
    }
});
// --- Start the Server ---
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});