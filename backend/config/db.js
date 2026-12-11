import mysql from 'mysql2/promise';
import './env.js';

// Create a connection pool to MySQL database
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gearnix_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * Helper function to execute Stored Procedures with parameters
 * @param {string} spName - Name of the stored procedure (e.g., 'sp_GetProducts')
 * @param {Array} params - Array of parameters to pass to the SP
 * @returns {Promise<any>} First result set returned by the SP
 */
export async function executeSP(spName, params = []) {
  const placeholders = params.map(() => '?').join(', ');
  const sql = `CALL ${spName}(${placeholders})`;
  
  const [rows] = await pool.query(sql, params);
  // Stored procedure returns array of results: [resultSet1, okPacket]
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : rows;
}

export default pool;
