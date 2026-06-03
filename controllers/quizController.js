const pool = require("../config/db");

const getChallenge = async (req, res) => {
  const worldId = parseInt(req.params.worldId);
  const challengeSequence = parseInt(req.params.challengeSequence);

  try {
    const data = await pool.query(
      "SELECT challengeContent FROM challenge WHERE challenge_worldId = ? AND challengeSequence = ?",
      [worldId, challengeSequence],
    );
    res.status(200).json({
      success: true,
      data: data[0],
    });
  } catch (error) {
    console.error("Error fetching challenge:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
