
import bcrypt from "bcrypt";
import pool from "../config/db.js";


// ==========================================
// HELPER: CREATE AUTHENTICATED SESSION
// ==========================================

// Creates a fresh session after successful authentication.
const createSession = async (req, userId) => {

    // Generate a new session ID to prevent session fixation.
    await new Promise((resolve, reject) => {
        req.session.regenerate((error) => {
            if (error) reject(error);
            else resolve();
        });
    });

    // Associate the session with the authenticated user.
    req.session.userId = userId;

    // Save the session to MySQL before responding.
    await new Promise((resolve, reject) => {
        req.session.save((error) => {
            if (error) reject(error);
            else resolve();
        });
    });
};


// ==========================================
// REGISTER USER
// ==========================================

export const registerUser = async (req, res) => {

    try {

        // Extract information sent from the React form.
        const { fname, lname, email, password } =
            req.body ?? {};

        // Validate incoming data types.
        if (
            typeof fname !== "string" ||
            typeof lname !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        // Remove unnecessary whitespace.
        const cleanFirstName = fname.trim();
        const cleanLastName = lname.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Validate first and last names.
        if (
            !cleanFirstName ||
            !cleanLastName ||
            cleanFirstName.length > 50 ||
            cleanLastName.length > 50
        ) {
            return res.status(400).json({
                message: "Please enter valid first and last names."
            });
        }

        // Validate email address.
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            !emailPattern.test(cleanEmail) ||
            cleanEmail.length > 255
        ) {
            return res.status(400).json({
                message: "Please enter a valid email."
            });
        }

        // Validate password length.
        // bcrypt supports a maximum of 72 bytes.
        if (
            [...password].length < 10 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Password must be at least 10 ."
            });
        }

        // Hash the password before storing it.
        const passwordHash = await bcrypt.hash(password, 12);

        // Parameterized SQL prevents SQL injection.
        const sql = `
            INSERT INTO users (
                fname,
                lname,
                email,
                password_hash
            )
            VALUES (?, ?, ?, ?)
        `;

        const values = [
            cleanFirstName,
            cleanLastName,
            cleanEmail,
            passwordHash
        ];

        // Insert the new account into MySQL.
        const [result] = await pool.execute(sql, values);

        // Return account information without the password hash.
        return res.status(201).json({
            message: "Account created successfully!",
            user: {
                userId: result.insertId,
                fname: cleanFirstName,
                lname: cleanLastName,
                email: cleanEmail
            }
        });

    } catch (error) {

        // Handle duplicate email addresses.
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error(
            "Registration error:",
            error.code || error.name
        );

        return res.status(500).json({
            message: "Unable to create account."
        });
    }
};


// ==========================================
// LOGIN USER
// ==========================================

export const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body ?? {};

        // Validate login credentials.
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            email.trim().length > 255 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Please enter valid login credentials."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Find the account associated with the email.
        const sql = `
            SELECT
                user_id,
                fname,
                lname,
                email,
                password_hash
            FROM users
            WHERE email = ?
        `;

        const [rows] = await pool.execute(sql, [cleanEmail]);

        // Reject login if no account exists.
        if (rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = rows[0];

        // Compare the entered password with the stored hash.
        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        // Reject incorrect passwords.
        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Create and save an authenticated session.
        await createSession(req, user.user_id);

        // Return safe user information to React.
        return res.status(200).json({
            message: "Login successful!",
            user: {
                userId: user.user_id,
                fname: user.fname,
                lname: user.lname,
                email: user.email
            }
        });

    } catch (error) {

        console.error("Login error:", error.code || error.name);

        return res.status(500).json({
            message: "Unable to log in."
        });
    }
};


// ==========================================
// GET CURRENT USER
// ==========================================

export const getCurrentUser = async (req, res) => {

    try {

        // Retrieve the authenticated ID from the session.
        const userId = req.session.userId;

        // SQL aliases convert snake_case to camelCase.
        const sql = `
            SELECT
                user_id AS userId,
                fname AS fname,
                lname AS lname,
                email
            FROM users
            WHERE user_id = ?
        `;

        const [rows] = await pool.execute(sql, [userId]);

        // Destroy the session if the account no longer exists.
        if (rows.length === 0) {

            return req.session.destroy((error) => {

                if (error) {
                    return res.status(500).json({
                        message: "Unable to clear session."
                    });
                }

                res.clearCookie("campus.sid", {
                    path: "/",
                    httpOnly: true,
                    sameSite: "lax",
                    secure: process.env.NODE_ENV === "production"
                });

                return res.status(401).json({
                    message: "Account not found."
                });
            });
        }

        // Return the currently authenticated user.
        return res.status(200).json({
            user: rows[0]
        });

    } catch (error) {

        console.error(
            "User retrieval error:",
            error.code || error.name
        );

        return res.status(500).json({
            message: "Unable to retrieve user."
        });
    }
};


// ==========================================
// LOGOUT USER
// ==========================================

export const logoutUser = (req, res) => {

    // Delete the authenticated session from MySQL.
    req.session.destroy((error) => {

        if (error) {
            return res.status(500).json({
                message: "Unable to log out."
            });
        }

        // Remove the session cookie from the browser.
        res.clearCookie("campus.sid", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).json({
            message: "Logged out successfully."
        });
    });
};
