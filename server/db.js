const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pensei_math_db', // Allow custom DB_NAME on cPanel or fallback to local
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Guardrail check on startup
(async () => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() as db');
    const currentDb = rows[0]?.db;
    const allowedDb = process.env.DB_NAME || 'pensei_math_db';
    if (currentDb !== allowedDb) {
      console.error(`FATAL SAFETY ERROR: Connected to unauthorized database '${currentDb}'. Expected '${allowedDb}'. Aborting.`);
      process.exit(1);
    }
    console.log(`[DB SUCCESS] Connected to database '${currentDb}'`);
  } catch (err) {
    console.error('[DB WARNING] Could not verify MySQL connection at boot:', err.message);
  }
})();

module.exports = pool;
