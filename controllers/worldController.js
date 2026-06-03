const pool = require("../config/db");

const getData = async (req, res) => {
  try {
    const data = await pool.query("SELECT * FROM world");
    if (!data) {
      return res.status(404).send({
        success: false,
        message: "No world found",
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
    const { sequence, worldName, worldDescription } = req.body;
    if (!sequence || !worldName || !worldDescription) {
      return res.status(400).json({
        success: false,
        message: "Please provide sequence, worldName, and worldDescription",
      });
    }
    await pool.query(
      "INSERT INTO world (sequence, worldName, worldDescription, createdDate) VALUES (?, ?, ?, NOW())",
      [sequence, worldName, worldDescription],
    );
    res.status(201).json({
      success: true,
      message: "World inserted successfully",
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
    const { worldId, sequence, worldName, worldDescription } = req.body;
    if (!worldId || !sequence || !worldName || !worldDescription) {
      return res.status(400).json({
        success: false,
        message: "Please provide sequence, worldName, and worldDescription",
      });
    }
    await pool.query(
      "UPDATE world SET worldName = ?, worldDescription = ?, sequence = ? WHERE worldId = ?",
      [worldName, worldDescription, sequence, worldId],
    );
    res.status(200).json({
      success: true,
      message: "World updated successfully",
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
    const { worldId } = req.body;
    if (!worldId) {
      return res.status(400).json({
        success: false,
        message: "Please provide worldId",
      });
    }
    await pool.query("DELETE FROM world WHERE worldId = ?", [worldId]);
    res.status(200).json({
      success: true,
      message: "World deleted successfully",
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

const searchWorld = async (req, res) => {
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
      "SELECT * FROM world WHERE worldId LIKE ? OR worldName LIKE ? OR worldDescription LIKE ? OR sequence LIKE ?",
      [searchParam, searchParam, searchParam, searchParam],
    );

    if (!data[0] || data[0].length === 0) {
      return res.status(404).json({
        success: false,
        message: "No worlds found matching your search",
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

const getSchema = async (req, res) => {
  try {
    const { worldId } = req.query;
    const dbName = process.env.DB_NAME;

    if (!dbName) {
      return res.status(400).json({
        success: false,
        message: "Database name not configured",
      });
    }

    let allowedTables = null;

    if (worldId) {
      const worldResult = await pool.query(
        "SELECT schemaTables FROM world WHERE worldId = ?",
        [worldId],
      );

      if (worldResult[0] && worldResult[0].length > 0) {
        const schemaTables = worldResult[0][0].schemaTables;
        if (schemaTables) {
          allowedTables = schemaTables
            .split(",")
            .map((t) => t.trim())
            .filter((t) => t.length > 0);
        }
      }
    }

    let query =
      "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?";
    let params = [dbName];

    if (allowedTables && allowedTables.length > 0) {
      const placeholders = allowedTables.map(() => "?").join(",");
      query += ` AND TABLE_NAME IN (${placeholders})`;
      params.push(...allowedTables);
    }

    const tablesResult = await pool.query(query, params);

    if (!tablesResult[0] || tablesResult[0].length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    const schema = [];

    for (const table of tablesResult[0]) {
      const tableName = table.TABLE_NAME;

      const columnsResult = await pool.query(
        "SELECT COLUMN_NAME, COLUMN_TYPE,  COLUMN_KEY, EXTRA FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION",
        [dbName, tableName],
      );

      schema.push({
        tableName,
        columns: columnsResult[0] || [],
      });
    }

    res.status(200).json({
      success: true,
      data: schema,
    });
  } catch (error) {
    console.error("Error fetching schema:", error);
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
  searchWorld,
  getSchema,
};
