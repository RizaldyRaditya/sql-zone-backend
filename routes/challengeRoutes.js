const express = require("express");
const {
  getData,
  insertData,
  updateData,
  deleteData,
  searchChallenge,
} = require("../controllers/challengeController");

const router = express.Router();
router.get("/getChallenge/world/:worldId", getData);
router.get("/getChallenge/:worldId/:challengeSequence", getData);
router.get("/getChallenge", getData);
router.post("/insertChallenge", insertData);
router.put("/updateChallenge", updateData);
router.delete("/deleteChallenge", deleteData);
router.get("/searchChallenge", searchChallenge);
module.exports = router;
