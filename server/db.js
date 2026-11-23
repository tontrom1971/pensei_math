const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'pensei_math_db', // STRICT: isolated database ONLY
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Guardrail check on startup
(async () => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() as db');
    const currentDb = rows[0]?.db;
    if (currentDb !== 'pensei_math_db') {
      console.error(`FATAL SAFETY ERROR: Connected to unauthorized database '${currentDb}'. Aborting.`);
      process.exit(1);
    }
    console.log(`[DB SUCCESS] Strictly connected to isolated database '${currentDb}'`);
  } catch (err) {
    console.error('[DB WARNING] Could not verify MySQL connection at boot:', err.message);
  }
})();

module.exports = pool;
