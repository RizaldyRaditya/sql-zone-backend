const express = require("express");
const {
  getData,
  insertData,
  updateData,
  deleteData,
  searchMateri,
  getMarkdownContent,
} = require("../controllers/materiController");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();
router.get("/markdown/:filename", getMarkdownContent);
router.get("/searchMateri", searchMateri);
router.get("/getMateri/world/:worldId", getData);
router.get("/getMateri", getData);
router.post("/insertMateri", upload.single("materiFile"), insertData);
router.put("/updateMateri", upload.single("materiFile"), updateData);
router.delete("/deleteMateri", deleteData);
module.exports = router;
