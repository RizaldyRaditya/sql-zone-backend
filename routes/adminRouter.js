const express = require("express");
const { getData, insertData, updateData, deleteData, searchAdmin  } = require("../controllers/adminController");

const router = express.Router();
router.get("/getAdmin", getData);
router.post("/insertAdmin", insertData);
router.put("/updateAdmin", updateData);
router.delete("/deleteAdmin", deleteData);
router.get("/searchAdmin", searchAdmin);
module.exports = router;