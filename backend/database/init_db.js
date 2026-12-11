import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from parent server directory
dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function initDatabase() {
  console.log('--- Gearnix MySQL Database Initialization ---');
  console.log(`Connecting to MySQL host: ${process.env.DB_HOST || 'localhost'}, user: ${process.env.DB_USER || 'root'}`);

  let connection;
  try {
    // Connect without database first to ensure database can be created
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true,
    });

    console.log(' Connected to MySQL Server successfully.');

    // Read the SQL script
    const sqlPath = path.join(__dirname, 'schema_and_procedures.sql');
    const rawSql = fs.readFileSync(sqlPath, 'utf8');

    // Remove DELIMITER statements for mysql2 driver compatibility
    const cleanSql = rawSql
      .replace(/DELIMITER \$\$/g, '')
      .replace(/DELIMITER ;/g, '')
      .replace(/\$\$/g, ';');

    console.log('Executing schema_and_procedures.sql...');
    await connection.query(cleanSql);

    console.log(` Database "${process.env.DB_NAME || 'gearnix_db'}" created with all tables and stored procedures.`);
  } catch (error) {
    console.error(' Error initializing database:', error.message);
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n Please update DB_PASSWORD in backend/.env with your MySQL root password.');
    }
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();
