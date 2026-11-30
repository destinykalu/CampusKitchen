
// Prevent unauthenticated users from accessing protected APIs.
export const requireAuth = (req, res, next) => {

    // Check whether the session contains a user ID.
    if (!req.session?.userId) {

        return res.status(401).json({
            message: "You must log in first."
        });
    }

    // Continue to the requested controller.
    next();
};
