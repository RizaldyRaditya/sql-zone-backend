const express = require("express");
const {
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
} = require("../controllers/userController");

const router = express.Router();
router.get("/getUser", getData);
router.get("/searchUser", searchUser);
router.get("/leaderboard", getLeaderboard);
router.post("/insertUser", insertData);
router.put("/updateUser", updateData);
router.delete("/deleteUser", deleteData);
router.post("/updateProgress", updateProgress);
router.post("/recordProgress", recordProgress);
router.post("/checkWorldCompletion", checkWorldCompletion);
router.get("/worldChallengeStatus", getWorldChallengeStatus);
module.exports = router;
