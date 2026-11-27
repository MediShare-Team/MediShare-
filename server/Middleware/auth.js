const jwt = require("jsonwebtoken");

// Use on any route that needs a signed-in user: router.get("/x", auth, handler)
module.exports = (req, res, next) => {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    try {
        req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
        next();
    } catch {
        res.status(401).json({ message: "Please sign in again." });
    }
};