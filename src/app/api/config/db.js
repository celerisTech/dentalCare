const mysql = require('mysql2/promise');

let pool = globalThis.__MYSQL_POOL__ || null;

function createDbPool(config) {
  return mysql.createPool(config);
}

async function getDbConnection() {
  if (pool) return pool;

  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'gobi_dental_centre',
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
    queueLimit: 0,
    connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT || 10000),
    multipleStatements: false,
  };

  try {
    pool = createDbPool(config);

    const [rows] = await pool.query('SELECT 1 AS test');
    if (!rows || (Array.isArray(rows) && rows[0]?.test !== 1)) {
      throw new Error('Database connection test failed');
    }

    globalThis.__MYSQL_POOL__ = pool;
    return pool;
  } catch (error) {
    console.error('Database connection error:', error);
    pool = null;
    globalThis.__MYSQL_POOL__ = null;
    throw error;
  }
}

async function query(sql, params = []) {
  const activePool = await getDbConnection();
  return activePool.execute(sql, params);
}

async function getConnection() {
  const activePool = await getDbConnection();
  return activePool.getConnection();
}

module.exports = {
  query,
  getConnection,
  getDb: getDbConnection,
};