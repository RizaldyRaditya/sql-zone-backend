const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username and password",
      });
    }

    const [existingUser] = await pool.query(
      "SELECT * FROM user WHERE username = ?",
      [username],
    );
    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.query(
      "INSERT INTO user (username, password, createdDate) VALUES (?, ? , NOW())",
      [username, hashedPassword],
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username and password",
      });
    }

    const [user] = await pool.query("SELECT * FROM user WHERE username = ?", [
      username,
    ]);
    if (user.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Username not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user[0].password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Wrong password",
      });
    }

    const token = jwt.sign(
      { id: user[0].userId, username: user[0].username },
      process.env.JWT_SECRET || "secret",
      {
        expiresIn: "1h",
      },
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user[0].userId,
        name: user[0].name,
        email: user[0].email,
        username: user[0].username,
      },
    });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Isi username & password" });
    }

    const [adminRows] = await pool.query("SELECT * FROM admin WHERE username = ?", [username]);

    if (adminRows.length === 0) {
      return res.status(404).json({ success: false, message: "Admin tidak ditemukan" });
    }

    const admin = adminRows[0];

    if (password !== admin.password) {
      return res.status(401).json({ success: false, message: "Password salah" });
    }

    const token = jwt.sign(
      { id: admin.adminId, username: admin.username, role: 'admin' },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "1h" }
    );

    res.status(200).json({
      success: true,
      message: "Login Admin Berhasil",
      token
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { register, login, adminLogin };
