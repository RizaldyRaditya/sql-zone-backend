const express = require("express");
const morgan = require("morgan");
const dotenv = require("dotenv");
const cors = require("cors");
const pool = require("./config/db");
const path = require("path");

dotenv.config();

const app = express();

// CORS configuration untuk React frontend
const corsOptions = {
  origin: function (origin, callback) {
    // Izinkan request dari localhost atau domain production
    const allowedOrigins = [
      "https://sqlzone.my.id",
      "http://localhost:5173",
      "http://localhost:3000",
      "https://localhost:5173",
    ];

    // Jika ada env variable FRONTEND_URL, tambahkan ke allowed list
    if (
      process.env.FRONTEND_URL &&
      !allowedOrigins.includes(process.env.FRONTEND_URL)
    ) {
      allowedOrigins.push(process.env.FRONTEND_URL);
    }

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("CORS blocked origin:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(morgan("combined"));

// Serve uploads folder as static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/tes", require("./routes/tesRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/world", require("./routes/worldRoutes"));
app.use("/api/user", require("./routes/userRouter"));
app.use("/api/admin", require("./routes/adminRouter"));
app.use("/api/challenge", require("./routes/challengeRoutes"));
app.use("/api/materi", require("./routes/materiRoutes"));

app.get("/tes", (req, res) => {
  res.status(200).send("Hello World TES");
});

const PORT = process.env.PORT || 8000;

pool
  .query("SELECT 1")
  .then(() => {
    console.log("Database connected successfully.");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
  });
