const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const getData = async (req, res) => {
  try {
    const data = await pool.query("SELECT * FROM user");
    if (!data) {
      return res.status(404).send({
        success: false,
        message: "No user found",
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

    const [existingUser] = await pool.query(
      "SELECT * FROM user WHERE username = ?",
      [username],
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Username already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.query(
      "INSERT INTO user (username, password, createdDate) VALUES (?, ?, NOW())",
      [username, hashedPassword],
    );
    res.status(201).json({
      success: true,
      message: "User inserted successfully",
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
    const { userId, username, password } = req.body;
    if (!userId || !username || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide userId, username, and password",
      });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await pool.query(
      "UPDATE user SET username = ?, password = ? WHERE userId = ?",
      [username, hashedPassword, userId],
    );
    res.status(200).json({
      success: true,
      message: "User updated successfully",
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
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Please provide userId",
      });
    }
    await pool.query("DELETE FROM user WHERE userId = ? IGNORE CONSTRAINTS", [
      userId,
    ]);
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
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

const searchUser = async (req, res) => {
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
      "SELECT * FROM user WHERE userId LIKE ? OR username LIKE ? OR totalScore LIKE ?",
      [searchParam, searchParam, searchParam],
    );

    if (!data[0] || data[0].length === 0) {
      return res.status(404).json({
        success: false,
        message: "No users found matching your search",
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

const updateProgress = async (req, res) => {
  try {
    const { userId, worldId, totalScore, totalTime } = req.body;

    if (
      !userId ||
      !worldId ||
      totalScore === undefined ||
      totalTime === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide userId, worldId, totalScore, and totalTime",
      });
    }

    const [user] = await pool.query("SELECT * FROM user WHERE userId = ?", [
      userId,
    ]);

    if (user.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const currentTotalScore = user[0].totalScore || 0;
    const currentTotalTimeStr = user[0].totalTime || "00:00:00";

    const timeParts = currentTotalTimeStr.split(":");
    let currentSeconds =
      (parseInt(timeParts[0]) || 0) * 3600 +
      (parseInt(timeParts[1]) || 0) * 60 +
      (parseInt(timeParts[2]) || 0);

    const newTotalSeconds = currentSeconds + totalTime;

    const hours = Math.floor(newTotalSeconds / 3600);
    const minutes = Math.floor((newTotalSeconds % 3600) / 60);
    const seconds = newTotalSeconds % 60;
    const newTotalTimeStr = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    const newTotalScore = currentTotalScore + totalScore;

    await pool.query(
      "UPDATE user SET totalScore = ?, totalTime = ?, lastUpdateDate = NOW() WHERE userId = ?",
      [newTotalScore, newTotalTimeStr, userId],
    );

    res.status(200).json({
      success: true,
      message: "User progress updated successfully",
      data: {
        userId,
        worldId,
        totalScore: newTotalScore,
        totalTime: newTotalTimeStr,
      },
    });
  } catch (error) {
    console.error("Error updating progress:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const [leaderboard] = await pool.query(
      "SELECT userId, username, totalScore, totalTime FROM user WHERE totalScore IS NOT NULL and totalTime IS NOT NULL ORDER BY totalScore DESC,totalTime DESC LIMIT 10",
    );

    res.status(200).json({
      success: true,
      data: leaderboard,
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const recordProgress = async (req, res) => {
  try {
    const { userId, worldId, challengeId } = req.body;

    if (!userId || !worldId || !challengeId) {
      return res.status(400).json({
        success: false,
        message: "Please provide userId, worldId, and challengeId",
      });
    }

    const [existingProgress] = await pool.query(
      "SELECT * FROM progress WHERE progress_userId = ? AND progress_worldId = ? AND progress_challengeId = ?",
      [userId, worldId, challengeId],
    );

    if (existingProgress.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Challenge already completed",
        data: existingProgress[0],
      });
    }

    await pool.query(
      "INSERT INTO progress (progress_userId, progress_worldId, progress_challengeId, isCompleted, completeTime) VALUES (?, ?, ?, ?, NOW())",
      [userId, worldId, challengeId, 1],
    );

    res.status(201).json({
      success: true,
      message: "Progress recorded successfully",
    });
  } catch (error) {
    console.error("Error recording progress:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const checkWorldCompletion = async (req, res) => {
  try {
    const { userId, worldId } = req.body;

    if (!userId || !worldId) {
      return res
        .status(400)
        .json({ success: false, message: "Missing params" });
    }

    const [worldRows] = await pool.query(
      "SELECT sequence FROM world WHERE worldId = ?",
      [worldId],
    );

    if (worldRows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "World not found" });
    }

    const currentSeq = worldRows[0].sequence;

    if (currentSeq === 1) {
      return res.status(200).json({ success: true, canAccess: true });
    }

    const [prevWorldRows] = await pool.query(
      "SELECT worldId FROM world WHERE sequence < ? ORDER BY sequence DESC LIMIT 1",
      [currentSeq],
    );

    if (prevWorldRows.length === 0) {
      return res.status(200).json({ success: true, canAccess: true });
    }

    const prevId = prevWorldRows[0].worldId;

    const [countRows] = await pool.query(
      "SELECT COUNT(*) as total FROM challenge WHERE challenge_worldId = ?",
      [prevId],
    );
    const totalChallenges = countRows[0].total;

    if (totalChallenges === 0) {
      return res.status(200).json({ success: true, canAccess: true });
    }

    const [progressRows] = await pool.query(
      "SELECT COUNT(DISTINCT progress_challengeId) as completed FROM progress WHERE progress_userId = ? AND progress_worldId = ? AND isCompleted = 1",
      [userId, prevId],
    );

    const completedCount = progressRows[0].completed || 0;

    console.log(
      `User ${userId} | World ${prevId} | Progress: ${completedCount}/${totalChallenges}`,
    );

    const canAccess = completedCount >= totalChallenges;

    return res.status(200).json({
      success: true,
      canAccess: canAccess,
      completedCount,
      totalChallenges,
    });
  } catch (error) {
    console.error("DETEKSI ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

const getWorldChallengeStatus = async (req, res) => {
  try {
    const { userId, worldId } = req.query;

    if (!userId || !worldId) {
      return res.status(400).json({
        success: false,
        message: "Please provide userId and worldId",
      });
    }

    const [challenges] = await pool.query(
      "SELECT challengeId FROM challenge WHERE challenge_worldId = ?",
      [worldId],
    );

    const [completedProgress] = await pool.query(
      "SELECT progress_challengeId FROM progress WHERE progress_userId = ? AND progress_worldId = ? AND isCompleted = 1",
      [userId, worldId],
    );

    const completedIds = new Set(
      completedProgress.map((p) => p.progress_challengeId),
    );

    const challengeStatus = challenges.map((challenge) => ({
      challengeId: challenge.challengeId,
      isCompleted: completedIds.has(challenge.challengeId),
    }));

    res.status(200).json({
      success: true,
      data: challengeStatus,
      totalChallenges: challenges.length,
      completedCount: completedIds.size,
    });
  } catch (error) {
    console.error("Error getting world challenge status:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  getData,
  insertData,
  updateData,
  deleteData,
  searchUser,
  updateProgress,
  getLeaderboard,
  recordProgress,
  checkWorldCompletion,
  getWorldChallengeStatus,
};
