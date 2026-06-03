const pool = require("../config/db");

const getData = async (req, res) => {
  try {
    // Jika filter by world/:worldId saja
    if (req.params.worldId && !req.params.challengeSequence) {
      const worldId = parseInt(req.params.worldId);

      const data = await pool.query(
        "SELECT c.*, w.worldName FROM challenge c LEFT JOIN world w ON c.challenge_worldId = w.worldId WHERE c.challenge_worldId = ? ORDER BY c.challengeSequence",
        [worldId],
      );

      if (!data || data[0].length === 0) {
        return res.status(404).send({
          success: false,
          message: "No challenges found for this world",
        });
      }

      return res.status(200).send({
        success: true,
        totalData: data[0].length,
        data: data[0],
      });
    }

    // Jika filter by worldId dan challengeSequence
    if (req.params.worldId && req.params.challengeSequence) {
      const worldId = parseInt(req.params.worldId);
      const challengeSequence = parseInt(req.params.challengeSequence);

      const data = await pool.query(
        "SELECT c.*, w.worldName FROM challenge c LEFT JOIN world w ON c.challenge_worldId = w.worldId WHERE c.challenge_worldId = ? AND c.challengeSequence = ?",
        [worldId, challengeSequence],
      );

      if (!data || data[0].length === 0) {
        return res.status(404).send({
          success: false,
          message: "Challenge not found",
        });
      }

      return res.status(200).send({
        success: true,
        data: data[0][0],
      });
    }

    // Jika tidak ada parameter, ambil semua challenge
    const data = await pool.query("SELECT * FROM challenge");
    if (!data) {
      return res.status(404).send({
        success: false,
        message: "No challenge found",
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
    const {
      worldId,
      challengeSequence,
      challengeContent,
      expectedQuery,
      baseScore,
    } = req.body;
    if (
      !worldId ||
      !challengeSequence ||
      !challengeContent ||
      !expectedQuery ||
      !baseScore
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const [existingWorld] = await pool.query(
      "SELECT * FROM world WHERE worldId = ?",
      [worldId],
    );
    if (existingWorld.length === 0) {
      return res.status(400).json({
        success: false,
        message: "World not found",
      });
    }

    await pool.query(
      "INSERT INTO challenge (challenge_worldId, challengeSequence, challengeContent, expectedQuery, baseScore, createdDate) VALUES (?, ?, ?, ?, ?, NOW())",
      [worldId, challengeSequence, challengeContent, expectedQuery, baseScore],
    );
    res.status(201).json({
      success: true,
      message: "Challenge inserted successfully",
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
    const {
      challengeId,
      worldId,
      challengeSequence,
      challengeContent,
      expectedQuery,
      baseScore,
    } = req.body;
    if (
      !challengeId ||
      !worldId ||
      !challengeSequence ||
      !challengeContent ||
      !expectedQuery ||
      !baseScore
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    await pool.query(
      "UPDATE challenge SET challenge_worldId = ?, challengeSequence = ?, challengeContent = ?, expectedQuery = ?, baseScore = ? WHERE challengeId = ?",
      [
        worldId,
        challengeSequence,
        challengeContent,
        expectedQuery,
        baseScore,
        challengeId,
      ],
    );
    res.status(200).json({
      success: true,
      message: "Challenge updated successfully",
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
    const { challengeId } = req.body;
    if (!challengeId) {
      return res.status(400).json({
        success: false,
        message: "Please provide challengeId",
      });
    }
    await pool.query("DELETE FROM challenge WHERE challengeId = ?", [
      challengeId,
    ]);
    res.status(200).json({
      success: true,
      message: "Challenge deleted successfully",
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

const searchChallenge = async (req, res) => {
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
      "SELECT * FROM challenge WHERE challengeId LIKE ? OR challenge_worldId LIKE ? OR challengeSequence LIKE ? OR challengeContent LIKE ? OR expectedQuery LIKE ? OR baseScore LIKE ?",
      [
        searchParam,
        searchParam,
        searchParam,
        searchParam,
        searchParam,
        searchParam,
      ],
    );

    if (!data[0] || data[0].length === 0) {
      return res.status(404).json({
        success: false,
        message: "No challenges found matching your search",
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

module.exports = {
  getData,
  insertData,
  updateData,
  deleteData,
  searchChallenge,
};
