// server.js
const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 5000;
const DATA_FILE = "registrations.json";

app.use(cors());
app.use(express.json());

// Load registrations from file
function loadRegistrations() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE));
}

// Save registrations to file
function saveRegistrations(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// POST /register - Add a new registration
app.post("/register", (req, res) => {
  const { name, email } = req.body;

  // Validation
  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email format." });
  }

  let registrations = loadRegistrations();

  // Prevent duplicate emails
  if (registrations.some(r => r.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: "Email already registered." });
  }

  const newEntry = {
    id: Date.now(),
    name,
    email,
    timestamp: new Date().toISOString()
  };

  registrations.push(newEntry);
  saveRegistrations(registrations);

  console.log("📝 New Registration:", newEntry);
  res.json({ success: true, entry: newEntry });
});

// GET /registrations - Fetch all registrations
app.get("/registrations", (req, res) => {
  const registrations = loadRegistrations();
  res.json(registrations);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
