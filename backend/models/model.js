const mysql = require("mysql2");

const db_config = {
  host: process.env.SQL_HOST,
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  database: process.env.ENV,
  port: process.env.SQL_PORT,
  keepAliveInitialDelay: 10000,
  enableKeepAlive: true,
};

let connection;

// Function to handle reconnection
function handleDisconnect() {
  connection = mysql.createConnection(db_config);

  connection.connect((err) => {
    if (err) {
      console.error("Error connecting to database:", err);
      setTimeout(handleDisconnect, 2000); // Retry after 2 seconds
    } else if (process.env.ENV === "myDB") {
      console.log(`Database connection success: ${process.env.ENV}`);
    }
  });

  connection.on("error", (err) => {
    console.error("Database error:", err);
    if (err.code === "PROTOCOL_CONNECTION_LOST") {
      console.warn("Connection lost, attempting to reconnect...");
      handleDisconnect(); // Recreate the connection
    } else {
      throw err;
    }
  });
}

handleDisconnect();

module.exports = connection;
