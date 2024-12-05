const mysql = require("mysql2");

const connection = mysql.createConnection({
  host: process.env.SQL_HOST,
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  database: process.env.ENV,
  port: process.env.SQL_PORT,
});

connection.connect(function (err) {
  if (err) console.error("error connecting: " + err.stack);
  else process.env.ENV === "myDB" && console.log(`databse connection success: ${process.env.ENV}`);
});

console.log(`${process.env.ENVIRONMENT}`)

module.exports = connection;
