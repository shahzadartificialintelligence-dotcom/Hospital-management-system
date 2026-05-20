require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path"); // 1. ADD THIS

const app = express();

app.use(cors());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 2. ADD THIS LINE TO SERVE YOUR HTML FILES
app.use("/frontend", express.static(path.join(__dirname, "frontend")));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/patient", require("./routes/patient"));
app.use("/api/doctor", require("./routes/doctor"));
app.use("/api/lab", require("./routes/lab"));

// Test route
app.get("/", (req, res) => {
  res.send("API Running...");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});