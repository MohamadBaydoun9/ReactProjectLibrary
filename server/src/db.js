const mysql = require("mysql2/promise");
require("dotenv").config({ quiet: true });

// Use a full connection URL if the host gives one (Railway: MYSQL_URL),
// otherwise the separate DB_* variables.
function connectionOptions() {
  const url = process.env.DATABASE_URL || process.env.MYSQL_URL;
  const base = url
    ? { uri: url }
    : {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "unilibrary",
      };

  return {
    ...base,
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
    // Cloud MySQL (e.g. Aiven) needs SSL
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  };
}

const pool = mysql.createPool(connectionOptions());

module.exports = { pool, connectionOptions };
