// Import mysql2 with Promise support for async/await.
import mysql from "mysql2/promise";

// Load our private database configuration.
import "dotenv/config";

// Create a reusable pool of database connections.
const pool = mysql.createPool({

    // The address of the MySQL server.
    host: process.env.DB_HOST,

    // The port MySQL listens on.
    port: Number(process.env.DB_PORT) || 3306,

    // The dedicated application database account.
    user: process.env.DB_USER,

    // The database account's private password.
    password: process.env.DB_PASSWORD,

    // The database our application will use.
    database: process.env.DB_NAME,

    // Wait for a connection if all connections are busy.
    waitForConnections: true,

    // Allow up to 10 database connections.
    connectionLimit: 10,

    // Limit how many connection requests can wait in line.
    queueLimit: 50

});

// Export the pool so other backend files can use it.
export default pool;