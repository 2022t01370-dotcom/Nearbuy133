require("dotenv").config(); // Must be at the very top to load env variables
const express = require("express");
const app = express();
const cors = require("cors");
const pool = require("./db");
const PDFDocument = require("pdfkit");
const multer = require("multer");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads")); // Serve uploaded images publicly

// --- CONFIG: MULTER UPLOADS ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// --- MIDDLEWARE: AUTHENTICATE TOKEN ---
// Protects routes by verifying the JWT "ID Card"
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) return res.status(401).json("Access Denied");

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json("Invalid Token");
    req.user = user;
    next();
  });
};

// --- HELPER: LOG ACTIVITY ---
const logActivity = async (userId, action, desc) => {
  try {
    await pool.query(
      "INSERT INTO activity_logs (user_id, action_type, description) VALUES ($1, $2, $3)",
      [userId, action, desc]
    );
  } catch (err) { console.error("Logging Error:", err); }
};

// ==========================================
//               AUTH ROUTES
// ==========================================

// 1. REGISTER
app.post("/users", async (req, res) => {
  try {
    const { username, email, password_hash } = req.body;
    
    const salt = await bcrypt.genSalt(10);
    const encryptedPassword = await bcrypt.hash(password_hash, salt);

    const newUser = await pool.query(
      "INSERT INTO users (username, email, password_hash) VALUES($1, $2, $3) RETURNING *",
      [username, email, encryptedPassword]
    );
    await logActivity(newUser.rows[0].user_id, "NEW_USER", `New user joined: ${email}`);
    res.json(newUser.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error (Email might exist)");
  }
});

// 2. LOGIN
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

    if (user.rows.length === 0) return res.status(401).json("User not found");

    const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
    if (!validPassword) return res.status(401).json("Wrong Password");

    const token = jwt.sign(
      { user_id: user.rows[0].user_id, role: user.rows[0].role }, 
      process.env.JWT_SECRET, 
      { expiresIn: "1h" }
    );

    await logActivity(user.rows[0].user_id, "LOGIN", "User logged in");
    
    res.json({
      token,
      user_id: user.rows[0].user_id,
      username: user.rows[0].username,
      email: user.rows[0].email,
      role: user.rows[0].role 
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// ==========================================
//              UPLOAD ROUTE
// ==========================================
app.post("/upload", authenticateToken, upload.single("image"), (req, res) => {
  try {
    const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (err) {
    console.error(err);
    res.status(500).send("Upload Error");
  }
});

// ==========================================
//             LISTING ROUTES
// ==========================================

// 3. POST AD (Protected)
app.post("/listings", authenticateToken, async (req, res) => {
  try {
    const { title, description, price, category, location, image_url } = req.body;
    const userId = req.user.user_id;

    const newListing = await pool.query(
      "INSERT INTO listings (user_id, title, description, price, category, location, image_url) VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING *",
      [userId, title, description, price, category, location, image_url]
    );
    await logActivity(userId, "NEW_LISTING", `Posted Ad: ${title}`);
    res.json(newListing.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// 4. GET ALL LISTINGS (Public)
app.get("/listings", async (req, res) => {
  try {
    const { search, category, location } = req.query;
    let queryText = "SELECT * FROM listings WHERE 1=1"; 
    let queryParams = [];
    let paramCount = 1;

    if (search) {
      queryText += ` AND (title ILIKE $${paramCount} OR description ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
      paramCount++;
    }
    if (category && category !== "All Categories") {
      queryText += ` AND category = $${paramCount}`;
      queryParams.push(category);
      paramCount++;
    }
    if (location && location !== "All of Sri Lanka") {
      queryText += ` AND location = $${paramCount}`;
      queryParams.push(location);
      paramCount++;
    }

    queryText += " ORDER BY created_at DESC";
    const allListings = await pool.query(queryText, queryParams);
    res.json(allListings.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// 5. GET SINGLE LISTING
app.get("/listings/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT listings.*, users.username, users.email AS seller_email, users.phone_number, users.phone_verified, users.is_verified 
      FROM listings JOIN users ON listings.user_id = users.user_id 
      WHERE listing_id = $1
    `;
    const listing = await pool.query(query, [id]);
    if (listing.rows.length === 0) return res.status(404).json("Item not found");
    res.json(listing.rows[0]);
  } catch (err) { console.error(err); res.status(500).send("Server Error"); }
});

// 6. GET MY LISTINGS
app.get("/users/:id/listings", async (req, res) => {
  try {
    const { id } = req.params;
    const myListings = await pool.query("SELECT * FROM listings WHERE user_id = $1 ORDER BY created_at DESC", [id]);
    res.json(myListings.rows);
  } catch (err) { console.error(err); res.status(500).send("Server Error"); }
});

// 7. DELETE LISTING (Protected)
app.delete("/listings/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.user_id;

    // Check ownership
    const checkOwner = await pool.query("SELECT * FROM listings WHERE listing_id = $1 AND user_id = $2", [id, userId]);
    if (checkOwner.rows.length === 0 && req.user.role !== 'admin') {
      return res.status(403).json("Unauthorized");
    }

    await pool.query("DELETE FROM listings WHERE listing_id = $1", [id]);
    res.json("Listing deleted");
  } catch (err) { console.error(err); res.status(500).send("Server Error"); }
});

// 7.5 UPDATE LISTING (Edit Ad)
app.put("/listings/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, category, location, image_url } = req.body;
    const userId = req.user.user_id;

    const checkOwner = await pool.query("SELECT * FROM listings WHERE listing_id = $1 AND user_id = $2", [id, userId]);
    if (checkOwner.rows.length === 0) {
      return res.status(403).json("You can only edit your own ads");
    }

    const updateListing = await pool.query(
      "UPDATE listings SET title = $1, description = $2, price = $3, category = $4, location = $5, image_url = $6 WHERE listing_id = $7 RETURNING *",
      [title, description, price, category, location, image_url, id]
    );

    await logActivity(userId, "EDIT_LISTING", `Edited Ad: ${title}`);
    res.json(updateListing.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// ==========================================
//           CHAT ROUTES (Protected)
// ==========================================

// 8. SEND MESSAGE
app.post("/messages", authenticateToken, async (req, res) => {
  try {
    const { receiver_id, content } = req.body;
    const senderId = req.user.user_id;

    const newMessage = await pool.query(
      "INSERT INTO messages (sender_id, receiver_id, content) VALUES($1, $2, $3) RETURNING *",
      [senderId, receiver_id, content]
    );
    res.json(newMessage.rows[0]);
  } catch (err) { console.error(err); res.status(500).send("Server Error"); }
});

// 9. GET CONVERSATIONS
app.get("/conversations", async (req, res) => {
  try {
    const { userId } = req.query;
    const query = `
      SELECT DISTINCT u.user_id, u.username, u.email
      FROM messages m
      JOIN users u ON (m.sender_id = u.user_id OR m.receiver_id = u.user_id)
      WHERE (m.sender_id = $1 OR m.receiver_id = $1) AND u.user_id != $1
    `;
    const conversations = await pool.query(query, [userId]);
    res.json(conversations.rows);
  } catch (err) { console.error(err); res.status(500).send("Server Error"); }
});

// 10. GET MESSAGES
app.get("/messages/:otherUserId", async (req, res) => {
  try {
    const { userId } = req.query;
    const { otherUserId } = req.params;
    const query = `
      SELECT * FROM messages 
      WHERE (sender_id = $1 AND receiver_id = $2) 
         OR (sender_id = $2 AND receiver_id = $1)
      ORDER BY created_at ASC
    `;
    const chat = await pool.query(query, [userId, otherUserId]);
    res.json(chat.rows);
  } catch (err) { console.error(err); res.status(500).send("Server Error"); }
});

// ==========================================
//             PROFILE ROUTES
// ==========================================

// 11. GET PROFILE (With Active Ads Count)
app.get("/profile/:id", async (req, res) => {
    try {
        const { id } = req.params;
        // Subquery counts listings for this user
        const query = `
          SELECT u.username, u.email, u.phone_number, u.phone_verified, u.role, u.is_verified, u.created_at,
          (SELECT COUNT(*) FROM listings WHERE user_id = u.user_id) AS active_ads
          FROM users u
          WHERE u.user_id = $1
        `;
        const user = await pool.query(query, [id]);
        if (user.rows.length === 0) return res.status(404).json("User not found");
        res.json(user.rows[0]);
    } catch (err) { 
        console.error(err); 
        res.status(500).send("Server Error"); 
    }
});

// 12. UPDATE PHONE
app.put("/profile/:id/phone", async (req, res) => {
    try {
        const { id } = req.params;
        const { phone } = req.body;
        await pool.query("UPDATE users SET phone_number = $1, phone_verified = FALSE WHERE user_id = $2", [phone, id]);
        res.json("Phone updated");
    } catch (err) { console.error(err); }
});

// 13. VERIFY OTP
app.post("/profile/:id/verify-otp", async (req, res) => {
    try {
        const { id } = req.params;
        const { otp } = req.body;
        if (otp === "1234") {
            await pool.query("UPDATE users SET phone_verified = TRUE WHERE user_id = $1", [id]);
            await logActivity(id, "PHONE_VERIFIED", "User verified phone");
            res.json("Success");
        } else { res.status(400).json("Invalid OTP"); }
    } catch (err) { console.error(err); }
});

// ==========================================
//             ADMIN ROUTES
// ==========================================

// 14. ADMIN STATS
app.get("/admin/stats", authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json("Admin Only");
  try {
    const userCount = await pool.query("SELECT COUNT(*) FROM users");
    const listingCount = await pool.query("SELECT COUNT(*) FROM listings");
    const logCount = await pool.query("SELECT COUNT(*) FROM activity_logs");
    res.json({ totalUsers: userCount.rows[0].count, totalListings: listingCount.rows[0].count, totalActivities: logCount.rows[0].count });
  } catch (err) { console.error(err); }
});

// 15. PDF REPORT
app.get("/admin/report", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const logs = await pool.query("SELECT * FROM activity_logs WHERE created_at BETWEEN $1 AND $2 ORDER BY created_at DESC", [startDate, endDate]);
    const users = await pool.query("SELECT COUNT(*) FROM users");
    const listings = await pool.query("SELECT COUNT(*) FROM listings");

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=Ikman_Admin_Report.pdf");
    doc.pipe(res);

    doc.fillColor("#444444").fontSize(20).text("NearBuy - Admin Report", 50, 50);
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, 200, 65, { align: "right" });
    doc.strokeColor("#aaaaaa").lineWidth(1).moveTo(50, 90).lineTo(550, 90).stroke();

    doc.moveDown();
    doc.fillColor("#000000").fontSize(14).text("Summary", 50, 110);
    doc.rect(50, 150, 500, 50).fill("#F0F0F0").stroke();
    doc.fillColor("#4F46E5").fontSize(12).text(`Total Users: ${users.rows[0].count}`, 70, 168);
    doc.text(`Total Listings: ${listings.rows[0].count}`, 250, 168);
    doc.text(`Total Activities: ${logs.rows.length}`, 430, 168);

    doc.moveDown(4);
    doc.fillColor("#000000").fontSize(14).text("Activity Log", 50, 230);
    
    let y = 260;
    doc.fontSize(10).font("Helvetica-Bold");
    doc.text("Date", 50, y); doc.text("Action", 180, y); doc.text("Description", 300, y);
    doc.strokeColor("#333").lineWidth(1.5).moveTo(50, y + 15).lineTo(550, y + 15).stroke();
    y += 25;

    doc.font("Helvetica").fontSize(10).fillColor("#333");
    logs.rows.forEach((log) => {
        if (y > 700) { doc.addPage(); y = 50; }
        doc.text(new Date(log.created_at).toLocaleString(), 50, y);
        doc.text(log.action_type, 180, y);
        doc.text(log.description, 300, y, { width: 250 });
        doc.strokeColor("#eee").lineWidth(1).moveTo(50, y + 15).lineTo(550, y + 15).stroke();
        y += 25;
    });
    doc.end();
  } catch (err) { console.error(err); res.status(500).send("Report Error"); }
});

// 16. ADMIN USERS
app.get("/admin/users", authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json("Admin Only");
    try {
      const query = `
        SELECT u.user_id, u.username, u.email, u.role, u.is_verified, u.sales_count, u.rating, u.phone_number, u.phone_verified,
        COUNT(l.listing_id) as total_listings
        FROM users u LEFT JOIN listings l ON u.user_id = l.user_id
        GROUP BY u.user_id ORDER BY u.user_id ASC`;
      const users = await pool.query(query);
      res.json(users.rows);
    } catch (err) { console.error(err); }
});

// 17. ADMIN VERIFY
app.put("/admin/users/:id/verify", authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json("Admin Only");
  try {
    const { id } = req.params;
    const { status } = req.body;
    await pool.query("UPDATE users SET is_verified = $1 WHERE user_id = $2", [status, id]);
    await logActivity(id, "ADMIN_ACTION", `User verification set to: ${status}`);
    res.json("User updated");
  } catch (err) { console.error(err); }
});

// 18. ADMIN BAN
app.delete("/admin/users/:id", authenticateToken, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json("Admin Only");
    try {
        const { id } = req.params;
        await pool.query("DELETE FROM listings WHERE user_id = $1", [id]);
        await pool.query("DELETE FROM messages WHERE sender_id = $1 OR receiver_id = $1", [id]);
        await pool.query("DELETE FROM users WHERE user_id = $1", [id]);
        res.json("User Banned");
    } catch (err) { console.error(err); }
});

app.listen(5000, () => {
  console.log("Secure Server running on 5000");
});