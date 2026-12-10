
const express = require("express");
const path = require("path");
const { pool, initializeDatabase } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Health-check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

// Get all students
app.get("/api/students", async (req, res) => {
  try {
    const [students] = await pool.query(
      "SELECT * FROM students ORDER BY id DESC"
    );
    res.json(students);
  } catch  {
    res.status(500).json({ message: "Unable to fetch students." });
  }
});

// Add a student
app.post("/api/students", async (req, res) => {
  try {
    const { name, email, department } = req.body;

    if (!name || !email || !department) {
      return res.status(400).json({
        message: "Name, email and department are required."
      });
    }

    const [result] = await pool.query(
      "INSERT INTO students (name, email, department) VALUES (?, ?, ?)",
      [name.trim(), email.trim(), department.trim()]
    );

    res.status(201).json({
      message: "Student added successfully.",
      id: result.insertId
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email already exists."
      });
    }

    res.status(500).json({ message: "Unable to add student." });
  }
});

// Delete a student
app.delete("/api/students/:id", async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM students WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found." });
    }

    res.json({ message: "Student deleted successfully." });
  } catch {
    res.status(500).json({ message: "Unable to delete student." });
  }
});

// Start server after database initialization
async function startServer() {
  try {
    await initializeDatabase();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
