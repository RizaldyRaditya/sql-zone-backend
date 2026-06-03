const express = require("express");
const { getData, executeQuery } = require("../controllers/tesConnection");

const router = express.Router();
router.get("/", (req, res) => {
  res.send("TES route is working");
});

router.get("/get", getData);
router.post("/executeQuery", executeQuery);

module.exports = router;
