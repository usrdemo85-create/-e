import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";
import { sendOrderConfirmation, sendShippingConfirmation } from "./server/email.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("ecommerce.db");
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const APP_URL = process.env.APP_URL || "http://localhost:3000";

// OAuth Config
const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const FACEBOOK_AUTH_URL = "https://www.facebook.com/v12.0/dialog/oauth";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image TEXT,
    category_id INTEGER,
    stock INTEGER DEFAULT 0,
    rating REAL DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories (id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    payment_method TEXT,
    payment_status TEXT DEFAULT 'unpaid',
    transaction_id TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY (order_id) REFERENCES orders (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    user_id INTEGER,
    rating INTEGER,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products (id),
    FOREIGN KEY (user_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER,
    receiver_id INTEGER,
    content TEXT NOT NULL,
    is_admin_reply INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users (id),
    FOREIGN KEY (receiver_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    full_name TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    alt_mobile_number TEXT,
    country TEXT DEFAULT 'Bangladesh',
    city TEXT NOT NULL,
    address_line TEXT NOT NULL,
    address_type TEXT NOT NULL, -- 'Home' or 'Office'
    is_default INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users (id)
  `);

  // Migration for addresses table
  const columns = db.prepare("PRAGMA table_info(addresses)").all() as any[];
  const columnNames = columns.map(c => c.name);
  if (!columnNames.includes('full_name')) {
    db.prepare("ALTER TABLE addresses ADD COLUMN full_name TEXT NOT NULL DEFAULT ''").run();
  }
  if (!columnNames.includes('mobile_number')) {
    db.prepare("ALTER TABLE addresses ADD COLUMN mobile_number TEXT NOT NULL DEFAULT ''").run();
  }
  if (!columnNames.includes('alt_mobile_number')) {
    db.prepare("ALTER TABLE addresses ADD COLUMN alt_mobile_number TEXT").run();
  }
  if (!columnNames.includes('address_type')) {
    db.prepare("ALTER TABLE addresses ADD COLUMN address_type TEXT NOT NULL DEFAULT 'Home'").run();
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS payment_methods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT NOT NULL, -- 'card', 'bkash', 'nagad'
      provider TEXT, -- 'visa', 'mastercard', etc.
      last4 TEXT,
      is_default INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
`);

// Seed initial data if empty
const userCount = db.prepare("SELECT count(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)").run("Admin", "admin@amarshop.com", hashedPassword, "admin");
  
  const categories = ["Electronics", "Fashion", "Home & Living", "Groceries"];
  const insertCategory = db.prepare("INSERT INTO categories (name) VALUES (?)");
  categories.forEach(cat => insertCategory.run(cat));

  const insertProduct = db.prepare("INSERT INTO products (name, description, price, image, category_id, stock, rating) VALUES (?, ?, ?, ?, ?, ?, ?)");
  insertProduct.run("Smartphone X1", "High-end smartphone with amazing camera", 45000, "https://picsum.photos/seed/phone/400/400", 1, 50, 4.5);
  insertProduct.run("Cotton T-Shirt", "100% organic cotton comfortable t-shirt", 800, "https://picsum.photos/seed/shirt/400/400", 2, 100, 4.2);
  insertProduct.run("Smart Watch Pro", "Track your fitness and notifications", 3500, "https://picsum.photos/seed/watch/400/400", 1, 30, 4.7);
  insertProduct.run("Leather Wallet", "Genuine leather wallet for men", 1200, "https://picsum.photos/seed/wallet/400/400", 2, 40, 4.0);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const isAdmin = (req: any, res: any, next: any) => {
    if (req.user?.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    next();
  };

  // API Routes
  app.post("/api/auth/signup", (req, res) => {
    const { name, email, password } = req.body;
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const result = db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)").run(name, email, hashedPassword);
      const token = jwt.sign({ id: result.lastInsertRowid, email, role: "user" }, JWT_SECRET);
      res.json({ token, user: { id: result.lastInsertRowid, name, email, role: "user" } });
    } catch (err: any) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    if (user && bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
      res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // OAuth Endpoints
  app.get("/api/auth/google/url", (req, res) => {
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || "",
      redirect_uri: `${APP_URL}/api/auth/google/callback`,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "select_account"
    });
    res.json({ url: `${GOOGLE_AUTH_URL}?${params.toString()}` });
  });

  app.get("/api/auth/facebook/url", (req, res) => {
    const params = new URLSearchParams({
      client_id: process.env.FACEBOOK_CLIENT_ID || "",
      redirect_uri: `${APP_URL}/api/auth/facebook/callback`,
      response_type: "code",
      scope: "email,public_profile"
    });
    res.json({ url: `${FACEBOOK_AUTH_URL}?${params.toString()}` });
  });

  // OAuth Callbacks
  app.get("/api/auth/:provider/callback", async (req, res) => {
    const { provider } = req.params;
    const { code } = req.query;

    if (!code) return res.send("No code provided");

    try {
      let userData: any = {};
      
      if (provider === "google") {
        // Exchange code for token
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            code: code as string,
            client_id: process.env.GOOGLE_CLIENT_ID || "",
            client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
            redirect_uri: `${APP_URL}/api/auth/google/callback`,
            grant_type: "authorization_code"
          })
        });
        const tokens = await tokenRes.json();
        
        // Get user info
        const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokens.access_token}` }
        });
        const googleUser = await userRes.json();
        userData = { email: googleUser.email, name: googleUser.name };
      } else if (provider === "facebook") {
        // Exchange code for token
        const tokenRes = await fetch(`https://graph.facebook.com/v12.0/oauth/access_token`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          params: {
            client_id: process.env.FACEBOOK_CLIENT_ID || "",
            client_secret: process.env.FACEBOOK_CLIENT_SECRET || "",
            redirect_uri: `${APP_URL}/api/auth/facebook/callback`,
            code: code as string
          }
        } as any);
        const tokens = await tokenRes.json();

        // Get user info
        const userRes = await fetch(`https://graph.facebook.com/me?fields=id,name,email&access_token=${tokens.access_token}`);
        const fbUser = await userRes.json();
        userData = { email: fbUser.email, name: fbUser.name };
      }

      // Find or create user
      let user = db.prepare("SELECT * FROM users WHERE email = ?").get(userData.email) as any;
      if (!user) {
        const dummyPassword = bcrypt.hashSync(Math.random().toString(36), 10);
        const result = db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)").run(userData.name, userData.email, dummyPassword);
        user = { id: result.lastInsertRowid, name: userData.name, email: userData.email, role: "user" };
      }

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);

      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ 
                  type: 'OAUTH_AUTH_SUCCESS', 
                  token: '${token}', 
                  user: ${JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role })} 
                }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Authentication successful. This window should close automatically.</p>
          </body>
        </html>
      `);
    } catch (err) {
      console.error(err);
      res.status(500).send("Authentication failed");
    }
  });

  app.get("/api/products", (req, res) => {
    const { category, search, minPrice, maxPrice } = req.query;
    let query = "SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE 1=1";
    const params: any[] = [];

    if (category) {
      query += " AND c.name = ?";
      params.push(category);
    }
    if (search) {
      query += " AND p.name LIKE ?";
      params.push(`%${search}%`);
    }
    if (minPrice) {
      query += " AND p.price >= ?";
      params.push(Number(minPrice));
    }
    if (maxPrice) {
      query += " AND p.price <= ?";
      params.push(Number(maxPrice));
    }

    const products = db.prepare(query).all(...params);
    res.json(products);
  });

  app.get("/api/products/:id", (req, res) => {
    const product = db.prepare("SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?").get(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    const reviews = db.prepare("SELECT r.*, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.product_id = ?").all(req.params.id);
    res.json({ ...product, reviews });
  });

  app.get("/api/categories", (req, res) => {
    const categories = db.prepare("SELECT * FROM categories").all();
    res.json(categories);
  });

  // Orders
  app.post("/api/orders", authenticate, (req: any, res) => {
    const { items, totalAmount, address, paymentMethod } = req.body;
    const userId = req.user.id;

    const transaction = db.transaction(() => {
      const result = db.prepare("INSERT INTO orders (user_id, total_amount, address, payment_method) VALUES (?, ?, ?, ?)").run(userId, totalAmount, address, paymentMethod);
      const orderId = result.lastInsertRowid;

      const insertItem = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
      for (const item of items) {
        insertItem.run(orderId, item.id, item.quantity, item.price);
      }
      return orderId;
    });

    const orderId = transaction();
    
    // Send Order Confirmation Email
    const user = db.prepare("SELECT name, email FROM users WHERE id = ?").get(userId) as any;
    if (user) {
      sendOrderConfirmation(user.email, {
        orderId,
        userName: user.name,
        totalAmount,
        address,
        items
      }).catch(err => console.error("Email error:", err));
    }

    res.json({ orderId, message: "Order created successfully" });
  });

  app.get("/api/orders/my-orders", authenticate, (req: any, res) => {
    const orders = db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(orders);
  });

  // Payment Simulation
  app.post("/api/payments/verify", authenticate, (req: any, res) => {
    const { orderId, transactionId, method } = req.body;
    // In a real app, you'd call bKash/Nagad API here
    db.prepare("UPDATE orders SET status = 'paid', payment_status = 'paid', transaction_id = ? WHERE id = ?").run(transactionId, orderId);
    res.json({ success: true, message: "Payment verified" });
  });

  // Chat API
  app.get("/api/messages", authenticate, (req: any, res) => {
    const userId = req.user.id;
    const messages = db.prepare(`
      SELECT * FROM messages 
      WHERE sender_id = ? OR receiver_id = ? 
      ORDER BY created_at ASC
    `).all(userId, userId);
    res.json(messages);
  });

  app.post("/api/messages", authenticate, (req: any, res) => {
    const { content, receiverId } = req.body;
    const senderId = req.user.id;
    const isAdminReply = req.user.role === 'admin' ? 1 : 0;
    
    // If user is sending, receiver is admin (id 1 usually)
    const finalReceiverId = receiverId || 1; 

    const result = db.prepare("INSERT INTO messages (sender_id, receiver_id, content, is_admin_reply) VALUES (?, ?, ?, ?)").run(senderId, finalReceiverId, content, isAdminReply);
    res.json({ id: result.lastInsertRowid });
  });

  // Addresses API
  app.get("/api/addresses", authenticate, (req: any, res) => {
    const addresses = db.prepare("SELECT * FROM addresses WHERE user_id = ?").all(req.user.id);
    res.json(addresses);
  });

  app.post("/api/addresses", authenticate, (req: any, res) => {
    try {
      const { full_name, mobile_number, alt_mobile_number, city, address_line, address_type } = req.body;
      const result = db.prepare(`
        INSERT INTO addresses (user_id, full_name, mobile_number, alt_mobile_number, city, address_line, address_type) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(req.user.id, full_name, mobile_number, alt_mobile_number, city, address_line, address_type);
      res.json({ id: result.lastInsertRowid });
    } catch (error: any) {
      console.error("Error saving address:", error);
      res.status(500).json({ error: error.message || "Failed to save address" });
    }
  });

  // Payment Methods API
  app.get("/api/payment-methods", authenticate, (req: any, res) => {
    const methods = db.prepare("SELECT * FROM payment_methods WHERE user_id = ?").all(req.user.id);
    res.json(methods);
  });

  app.post("/api/payment-methods", authenticate, (req: any, res) => {
    const { type, provider, last4 } = req.body;
    const result = db.prepare("INSERT INTO payment_methods (user_id, type, provider, last4) VALUES (?, ?, ?, ?)").run(req.user.id, type, provider, last4);
    res.json({ id: result.lastInsertRowid });
  });

  // Admin Routes
  app.get("/api/admin/orders", authenticate, isAdmin, (req, res) => {
    const orders = db.prepare("SELECT o.*, u.name as user_name, u.email as user_email FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC").all();
    res.json(orders);
  });

  app.patch("/api/admin/orders/:id/status", authenticate, isAdmin, (req, res) => {
    const { status } = req.body;
    const orderId = req.params.id;

    const order = db.prepare("SELECT o.*, u.name as user_name, u.email as user_email FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?").get(orderId) as any;
    
    if (!order) return res.status(404).json({ error: "Order not found" });

    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, orderId);

    if (status === 'shipped') {
      sendShippingConfirmation(order.user_email, {
        orderId,
        userName: order.user_name,
        address: order.address
      }).catch(err => console.error("Email error:", err));
    }

    res.json({ success: true, message: `Order status updated to ${status}` });
  });

  app.get("/api/admin/chats", authenticate, isAdmin, (req, res) => {
    // Get unique users who have sent messages
    const chats = db.prepare(`
      SELECT DISTINCT u.id, u.name, u.email, 
      (SELECT content FROM messages WHERE sender_id = u.id OR receiver_id = u.id ORDER BY created_at DESC LIMIT 1) as last_message,
      (SELECT created_at FROM messages WHERE sender_id = u.id OR receiver_id = u.id ORDER BY created_at DESC LIMIT 1) as last_message_at
      FROM users u
      JOIN messages m ON u.id = m.sender_id OR u.id = m.receiver_id
      WHERE u.role != 'admin'
      ORDER BY last_message_at DESC
    `).all();
    res.json(chats);
  });

  app.get("/api/admin/chats/:userId", authenticate, isAdmin, (req, res) => {
    const messages = db.prepare(`
      SELECT * FROM messages 
      WHERE sender_id = ? OR receiver_id = ? 
      ORDER BY created_at ASC
    `).all(req.params.userId, req.params.userId);
    res.json(messages);
  });

  app.post("/api/admin/products", authenticate, isAdmin, (req, res) => {
    const { name, description, price, image, category_id, stock } = req.body;
    const result = db.prepare("INSERT INTO products (name, description, price, image, category_id, stock) VALUES (?, ?, ?, ?, ?, ?)").run(name, description, price, image, category_id, stock);
    res.json({ id: result.lastInsertRowid });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
