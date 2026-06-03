const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const getData = async (req, res) => {
  try {
    const data = await pool.query("SELECT * FROM admin");
    if (!data) {
      return res.status(404).send({
        success: false,
        message: "No admin found",
      });
    }
    res.status(200).send({
      success: true,
      totalData: data[0].length,
      data: data[0],
    });
  } catch (error) {
    console.error("Error fetching data:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      error,
    });
  }
};

const insertData = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username and password",
      });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.query(
      "INSERT INTO admin (username, password, createdDate) VALUES (?, ?, NOW())",
      [username, hashedPassword],
    );
    res.status(201).json({
      success: true,
      message: "Admin inserted successfully",
    });
  } catch (error) {
    console.error("Error inserting data:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      error,
    });
  }
};

const updateData = async (req, res) => {
  try {
    const { adminId, username, password } = req.body;
    if (!adminId || !username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide adminId, username, and password",
      });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.query(
      "UPDATE admin SET username = ?, password = ? WHERE adminId = ?",
      [username, hashedPassword, adminId],
    );
    res.status(200).json({
      success: true,
      message: "Admin updated successfully",
    });
  } catch (error) {
    console.error("Error updating data:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      error,
    });
  }
};

const deleteData = async (req, res) => {
  try {
    const { adminId } = req.body;
    if (!adminId) {
      return res.status(400).json({
        success: false,
        message: "Please provide adminId",
      });
    }
    await pool.query("DELETE FROM admin WHERE adminId = ?", [adminId]);
    res.status(200).json({
      success: true,
      message: "Admin deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting data:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      error,
    });
  }
};

const searchAdmin = async (req, res) => {
  try {
    const { param } = req.body;
    if (!param || param.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Please provide a search parameter",
      });
    }

    const searchParam = `%${param}%`;

    const data = await pool.query(
      "SELECT * FROM admin WHERE adminId LIKE ? OR username LIKE ?",
      [searchParam, searchParam],
    );

    if (!data[0] || data[0].length === 0) {
      return res.status(404).json({
        success: false,
        message: "No admins found matching your search",
        data: [],
      });
    }

    res.status(200).json({
      success: true,
      totalData: data[0].length,
      data: data[0],
    });
  } catch (error) {
    console.error("Error searching data:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      error,
    });
  }
};

module.exports = { getData, insertData, updateData, deleteData, searchAdmin };
