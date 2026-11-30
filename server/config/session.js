
import "dotenv/config";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";

// Initialize the MySQL session store.
const MySQLStore = MySQLStoreFactory(session);

// Make sure a session secret has been configured.
if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is required.");
}

// Configure MySQL to store authenticated sessions.
const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    // The sessions table was created manually.
    createDatabaseTable: false,

    // Automatically delete expired sessions.
    clearExpired: true,
    checkExpirationInterval: 15 * 60 * 1000,

    // Sessions expire after 24 hours.
    expiration: 24 * 60 * 60 * 1000
});

// Configure authentication session middleware.
const sessionMiddleware = session({
    name: "campus.sid",
    store: sessionStore,

    // Signs cookies to prevent tampering.
    secret: process.env.SESSION_SECRET,

    // Avoid unnecessarily saving unchanged sessions.
    resave: false,

    // Do not create sessions for unauthenticated visitors.
    saveUninitialized: false,

    cookie: {
        // Prevent JavaScript from reading the cookie.
        httpOnly: true,

        // Require HTTPS in production.
        secure: process.env.NODE_ENV === "production",

        // Reduce cross-site request risks.
        sameSite: "lax",

        // Cookie expires after 24 hours.
        maxAge: 24 * 60 * 60 * 1000,

        path: "/"
    }
});

export default sessionMiddleware;
