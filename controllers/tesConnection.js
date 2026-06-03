const pool = require("../config/db");

const getData = async (req, res) => {
  try {
    const data = await pool.query("SELECT * FROM user");
    if (!data) {
      return res.status(404).send({
        success: false,
        message: "No data found",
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

const executeQuery = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query || query.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Query cannot be empty",
      });
    }

    const queryUpper = query.trim().toUpperCase();
    if (!queryUpper.startsWith("SELECT")) {
      return res.status(400).json({
        success: false,
        message: "Only SELECT queries are allowed",
      });
    }

    const data = await pool.query(query);

    res.status(200).json({
      success: true,
      message: "Query executed successfully",
      data: data[0],
      columns: data[0].length > 0 ? Object.keys(data[0][0]) : [],
    });
  } catch (error) {
    console.error("Error executing query:", error);
    
    let errorMessage = error.message;
    let detailedError = errorMessage;
    
    if (error.code === "ER_PARSE_ERROR") {
      detailedError = `Syntax Error: ${error.sqlMessage}`;
    } else if (error.code === "ER_BAD_FIELD_ERROR") {
      detailedError = `Column tidak ditemukan: ${error.sqlMessage}`;
    } else if (error.code === "ER_NO_SUCH_TABLE") {
      detailedError = `Table tidak ditemukan: ${error.sqlMessage}`;
    } else if (error.code === "ER_NONUNIQ_TABLE") {
      detailedError = `Ada table yang muncul lebih dari satu kali: ${error.sqlMessage}`;
    } else if (error.code === "ER_AMBIGUOUS_FIELD_IN_ON_CLAUSE") {
      detailedError = `Column ambiguous (muncul di multiple table): ${error.sqlMessage}`;
    } else if (error.code === "ER_MIX_OF_GROUP_AND_NONGROUP_FIELDS") {
      detailedError = `Error GROUP BY: Semua kolom non-aggregat harus ada di GROUP BY clause. ${error.sqlMessage}`;
    } else if (error.code === "ER_WRONG_GROUP_FIELD") {
      detailedError = `Column pada GROUP BY tidak ada di table: ${error.sqlMessage}`;
    } else if (error.sqlMessage) {
      detailedError = error.sqlMessage;
    }
    
    res.status(400).json({
      success: false,
      message: "Error executing query",
      error: detailedError,
      code: error.code,
    });
  }
};

module.exports = { getData, executeQuery };
