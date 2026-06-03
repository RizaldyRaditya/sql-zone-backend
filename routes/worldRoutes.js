const express = require("express");
const {
  getData,
  insertData,
  updateData,
  deleteData,
  searchWorld,
  getSchema,
} = require("../controllers/worldController");

const router = express.Router();
router.get("/getWorld", getData);
router.get("/getSchema", getSchema);
router.post("/insertWorld", insertData);
router.put("/updateWorld", updateData);
router.delete("/deleteWorld", deleteData);
router.get("/searchWorld", searchWorld);
module.exports = router;
