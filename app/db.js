
const mysql = require("mysql2/promise");

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root123",
  database: process.env.DB_NAME || "student_db",
  waitForConnections: true,
  connectionLimit: 10,

  // Fix MySQL 8 authentication
  allowPublicKeyRetrieval: true,
});

// Create students table and retry until MySQL is ready
async function initializeDatabase() {
  for (let attempt = 1; attempt <= 30; attempt++) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS students (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          email VARCHAR(150) NOT NULL UNIQUE,
          department VARCHAR(100) NOT NULL
        )
      `);

      console.log("Database connected and table ready.");
      return;
    } catch (error) {
      console.log(`Database connection attempt ${attempt}/30 failed.`);
      if (attempt === 30) throw error;

      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
}

module.exports = { pool, initializeDatabase };
