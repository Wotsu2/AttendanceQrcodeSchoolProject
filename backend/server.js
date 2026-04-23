require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const session = require('express-session');
const bcrypt = require('bcrypt');
const rateLimit = require('express-rate-limit');
const multer = require("multer");
const path = require("path");

const app = express();
const port = 3000;

// serve uploaded images
app.use("/uploads", express.static("uploads"));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });
app.use(session({
    secret: 'arena_secret_key', // Use a unique string
    resave: false,              // Don't save session if unmodified
    saveUninitialized: true,    // Save new sessions
    cookie: { 
        secure: false,            // Set to true if using HTTPS
        maxAge: 1000 * 60 * 60    // Session expires in 1 hour
  }
}));

app.use(cors());
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,  // 👈 reads from .env
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: process.env.NODE_ENV === 'production',  // 👈 HTTPS only in production
        httpOnly: true,   // 👈 JavaScript cant steal the cookie
        maxAge: 1000 * 60 * 60  // 1 hour
    }
}));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'attendance'
});

db.connect((err) => {
    if (err) console.error('Error connecting to database:', err);
    else console.log('Connected to database');
});

const limiter = rateLimit({ 
    windowMs: 15 * 60 * 1000,  // 15 minutes
    max: 5,                    // only 5 login attempts
    message: { success: false, message: 'Too many login attempts, try again later' }
});

app.use('/login', limiter);

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const query = 'SELECT * FROM users_tb WHERE username = ?'; // removed p_word check

    db.execute(query, [username], async (err, results) => {
        if (err) return res.status(500).json({ error: 'Login failed' });

        if (results.length > 0) {
            const match = await bcrypt.compare(password, results[0].p_word);
            if (match) {
                req.session.user = results[0];
                return res.json({ 
                    success: true, 
                    message: 'login successful', 
                    user: { 
                        username: results[0].username, 
                        role: results[0].role  // 👈 sends role to frontend
                    }
                });
            }
        }
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    });
});

app.post('/Qrlogin', (req, res) => {
    const { qrCodeToken } = req.body;
    const QrloginQuery = 'SELECT username FROM users_tb WHERE qrcode = ?';
    
    db.execute(QrloginQuery, [qrCodeToken], (err, results) => {
        if (err) return res.status(500).json({ error: err.message }); 
        if (results.length === 0) return res.status(404).json({ success: false, message: 'QR code not found' });
        
        const username = results[0].username;
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

        let present = 0, late = 0, absent = 0, condition = "";
        const hour = now.getHours();

        if (hour >= 8) {
            absent = 1; condition = "Absent";
        } else if (hour >= 7) {
            late = 1; condition = "Late";
        } else {
            present = 1; condition = "Present";
        }

        // 1. Insert into Attendance Table
        const QrInsertQuery = `INSERT INTO usersattendance_tb (user_id, present, absent, late, clock) VALUES (?, ?, ?, ?, ?)`;
        
        db.query(QrInsertQuery, [username, present, absent, late, time], (insertErr) => {
            if (insertErr) return res.status(500).json({ error: insertErr.message });

            // 2. Check dates_tb (ONLY after the first insert succeeds)
            const checkQuery = "SELECT * FROM dates_tb WHERE user_id = ?";
            db.query(checkQuery, [username], (checkErr, dateResult) => {
                if (checkErr) return res.status(500).json({ error: checkErr.message });

                if (dateResult.length === 0) {
                    // NEW RECORD
                    const insertDate = "INSERT INTO dates_tb (user_id, day1) VALUES (?, ?)";
                    db.query(insertDate, [username, condition], (dayErr) => {
                        if (dayErr) return res.status(500).json({ error: dayErr.message });
                        
                        // FINAL RESPONSE
                        req.session.user = results[0];
                        return res.json({ success: true, message: 'Login & Day 1 recorded', user: results[0] });
                    });
                } else {
                    // UPDATE EXISTING RECORD
                    const data = dateResult[0];
                    let nextDayColumn = null;

                    for (let i = 1; i <= 10; i++) {
                        if (!data[`day${i}`]) {
                            nextDayColumn = `day${i}`;
                            break;
                        }
                    }

                    if (nextDayColumn) {
                        const updateQuery = `UPDATE dates_tb SET ${nextDayColumn} = ? WHERE user_id = ?`;
                        db.query(updateQuery, [condition, username], (upErr) => {
                            if (upErr) return res.status(500).json({ error: upErr.message });
                            
                            req.session.user = results[0];
                            return res.json({ success: true, message: `Attendance updated for ${nextDayColumn}`, user: results[0] });
                        });
                    } else {
                        // All days full - still send success
                        req.session.user = results[0];
                        return res.json({ success: true, message: 'Login successful (All days full)', user: results[0] });
                    }
                }
            });
        });
    });
});

app.post('/insert', upload.single("photo"), async (req, res) => {
    const {
        user_id,
        defaultPassword,
        generateQrcode,
        firstname,
        middlename,
        lastname,
        age,
        address,
        contact
    } = req.body;

    const photoName = req.file.filename;

    const hashedPassword = await bcrypt.hash(defaultPassword, 12);

    const sqlUsers = `
    INSERT INTO users_tb (username, p_word, qrcode, role)
    VALUES (?, ?, ?, ?)
    `;
    
    db.query(sqlUsers, [user_id, hashedPassword, generateQrcode, 'student'], (err) => {
    if (err) return res.send(err);

        const sqlInfo = `
        INSERT INTO usersinformation_tb
        (user_id, firstname, middlename, lastname, age, address, contact, picture)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        
        db.query(sqlInfo, [user_id, firstname, middlename, lastname, age, address, contact, photoName],
            (err) => {
                if (err) return res.send(err);

                const sqlAttend = `
                INSERT INTO usersattendance_tb (user_id) VALUES (?)`;
                db.query(sqlAttend, [user_id], (err) => {
                    if (err) return res.send(err);

                    res.json({ message: "User created successfully" });
                });
            }
        );
    });
});

app.post('/admin/reset', (req, res) => {
    const sqlReset = `
    TRUNCATE TABLE usersattendance_tb
    `;
    db.query(sqlReset, (err, results) => {
        if (err) return res.send(err);
            const sqlDayReset = 'TRUNCATE TABLE dates_tb';
            db.query(sqlDayReset, (err, results) => {
                if (err) return res.send(err);

                res.json({message: 'Dashboard Is RESET'});
            })
        
    });
});

app.post('/api/users/edit', (req, res) => {
    const {user_id, firstname, middlename, lastname, age, address, contact} = req.body;
    const sqlUsersUpdate = "UPDATE usersinformation_tb SET firstname = ?, middlename = ?, lastname = ?, age = ?, address = ?, contact = ? WHERE user_id = ?";
    db.query(sqlUsersUpdate, [firstname, middlename, lastname, age, address, contact, user_id], (err, results) => {
        if (err) {
            console.log(err)
            res.status(500).send(err)
        } else {
            res.status(201).send({ message: "All records Updated successfully!" });
        }
    })
});

app.get('/api/users', (req, res) => {
    const loggedInUsername = req.query.username;
    const { user_id } = req.params;
    const sqlSelect = `
        SELECT info.*, u.qrcode FROM 
        usersinformation_tb AS info JOIN 
        users_tb AS u ON info.user_id = u.username WHERE info.user_id = ?`;
    db.query(sqlSelect, [loggedInUsername], (err, results) => {
    if (err) return res.send(err);

    res.json(results[0]);
  });

});

app.get('/admin/dashboard', (req, res) => {
    const sqlattendance = `
        SELECT 
            SUM(present) AS present, 
            SUM(absent) AS absent, 
            SUM(late) AS late 
        FROM usersattendance_tb`;
    db.query(sqlattendance, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
         
        res.json(results[0]);
    });
});
app.get('/api/attendance-history', (req, res) => {
    const sql = `
        SELECT att.*, info.firstname, info.middlename, info.lastname 
        FROM usersattendance_tb AS att
        JOIN usersinformation_tb AS info ON att.user_id = info.user_id
        ORDER BY att.id DESC`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});


app.get('/api/attendance-days', (req, res) => {
    const user_id = req.query.user_id;
    const sql = 'SELECT * FROM dates_tb WHERE user_id = ?';

    db.query(sql, [user_id], (err, results) => {
        if (err) return res.status(500).send(err);
        
        // Send the first object directly, or an empty object if not found
        res.json(results[0] || {}); 
    });
});

app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));