const pool = require("../config/db");
const fs = require("fs");
const path = require("path");

const getData = async (req, res) => {
  try {
    if (req.params.worldId) {
      const worldId = parseInt(req.params.worldId);

      const data = await pool.query(
        "SELECT * FROM materi WHERE materi_worldId = ?",
        [worldId],
      );

      if (!data || data[0].length === 0) {
        return res.status(404).send({
          success: false,
          message: "No materi found for this world",
        });
      }

      return res.status(200).send({
        success: true,
        data: data[0][0],
      });
    }

    const data = await pool.query("SELECT * FROM materi");
    if (!data) {
      return res.status(404).send({
        success: false,
        message: "No materi found",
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
    const { worldId, materiHeader } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a .md file",
      });
    }

    if (!worldId || !materiHeader) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Error deleting file:", err);
      });
      return res.status(400).json({
        success: false,
        message: "Please provide worldId, materiHeader, and upload a .md file",
      });
    }

    const [existingWorld] = await pool.query(
      "SELECT * FROM world WHERE worldId = ?",
      [worldId],
    );
    if (existingWorld.length === 0) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Error deleting file:", err);
      });
      return res.status(400).json({
        success: false,
        message: "World not found",
      });
    }

    const filePath = `/uploads/materi/${req.file.filename}`;

    await pool.query(
      "INSERT INTO materi (materi_worldId, materiHeader, materiContent, createdDate) VALUES (?, ?, ?, NOW())",
      [worldId, materiHeader, filePath],
    );
    res.status(201).json({
      success: true,
      message: "Materi inserted successfully",
      data: {
        file: req.file.filename,
        path: filePath,
      },
    });
  } catch (error) {
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Error deleting file:", err);
      });
    }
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
    const { materiId, worldId, materiHeader } = req.body;
    if (!materiId || !worldId || !materiHeader) {
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error("Error deleting file:", err);
        });
      }
      return res.status(400).json({
        success: false,
        message: "Please provide materiId, worldId, and materiHeader",
      });
    }

    const [existingMateri] = await pool.query(
      "SELECT materiContent FROM materi WHERE materiId = ?",
      [materiId],
    );

    if (existingMateri.length === 0) {
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error("Error deleting file:", err);
        });
      }
      return res.status(404).json({
        success: false,
        message: "Materi not found",
      });
    }

    let filePath = existingMateri[0].materiContent; 

    if (req.file) {
      const oldFilePath = existingMateri[0].materiContent.replace(
        "/uploads/materi/",
        "",
      );
      const fullOldPath = path.join(
        __dirname,
        "../uploads/materi",
        oldFilePath,
      );

      fs.unlink(fullOldPath, (err) => {
        if (err && err.code !== "ENOENT") {
          console.error("Error deleting old file:", err);
        }
      });

      filePath = `/uploads/materi/${req.file.filename}`;
    }

    await pool.query(
      "UPDATE materi SET materi_worldId = ?, materiHeader = ?, materiContent = ? WHERE materiId = ?",
      [worldId, materiHeader, filePath, materiId],
    );
    res.status(200).json({
      success: true,
      message: "Materi updated successfully",
      data: {
        path: filePath,
      },
    });
  } catch (error) {
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Error deleting file:", err);
      });
    }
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
    const { materiId } = req.body;
    if (!materiId) {
      return res.status(400).json({
        success: false,
        message: "Please provide materiId",
      });
    }

    const [existingMateri] = await pool.query(
      "SELECT materiContent FROM materi WHERE materiId = ?",
      [materiId],
    );

    if (existingMateri.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Materi not found",
      });
    }

    const filePath = existingMateri[0].materiContent.replace(
      "/uploads/materi/",
      "",
    );
    const fullPath = path.join(__dirname, "../uploads/materi", filePath);

    fs.unlink(fullPath, (err) => {
      if (err && err.code !== "ENOENT") {
        console.error("Error deleting file:", err);
      }
    });

    await pool.query("DELETE FROM materi WHERE materiId = ?", [materiId]);
    res.status(200).json({
      success: true,
      message: "Materi deleted successfully",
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

const searchMateri = async (req, res) => {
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
      "SELECT * FROM materi WHERE materiId LIKE ? OR materi_worldId LIKE ? OR materiHeader LIKE ? OR materiContent LIKE ?",
      [searchParam, searchParam, searchParam, searchParam],
    );

    if (!data[0] || data[0].length === 0) {
      return res.status(404).json({
        success: false,
        message: "No materi found matching your search",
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

const getMarkdownContent = async (req, res) => {
  try {
    const { filename } = req.params;

    if (!filename) {
      return res.status(400).json({
        success: false,
        message: "Please provide filename",
      });
    }

    const filePath = path.join(__dirname, "../uploads/materi", filename);

    const realPath = path.resolve(filePath);
    const uploadsDir = path.resolve(path.join(__dirname, "../uploads/materi"));

    if (!realPath.startsWith(uploadsDir)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    const content = fs.readFileSync(filePath, "utf-8");
    res.status(200).send(content);
  } catch (error) {
    console.error("Error reading markdown file:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
      error,
    });
  }
};

module.exports = {
  getData,
  insertData,
  updateData,
  deleteData,
  searchMateri,
  getMarkdownContent,
};
