const Pool = require("pg").Pool;

const pool = new Pool({
  user: "postgres",
  password: "Dak@20021216", // <--- IMPORTANT: ERASE THIS AND TYPE YOUR ACTUAL PASSWORD
  host: "localhost",
  port: 5432,
  database: "marketplace"
});

module.exports = pool; 