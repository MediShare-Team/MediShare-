const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../Middleware/auth");

const router = express.Router();
const byEmail = { locale: "en", strength: 2 };
const makeToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, age: u.age, weight: u.weight, phone: u.phone, email: u.email });

// POST /api/auth/register  (new login)
router.post("/register", async (req, res) => {
    try {
        const { name, password, age, weight, phone, email, medicines = [], routine = {}, family = [] } = req.body;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (!name || !password || password.length < 6 || !age || !weight || !phone || !normalizedEmail) {
            return res.status(400).json({ message: "Please fill in all details. The password needs at least 6 characters." });
        }

        // Names may be shared; email addresses must be unique (case-insensitively).
        if (await User.findOne({ email: normalizedEmail }).collation(byEmail)) {
            return res.status(409).json({ message: "An account with this email already exists. Please sign in or use another email." });
        }

        const user = await User.create({
            name: name.trim(), age, weight, phone, email: normalizedEmail, medicines, routine,
            passwordHash: await bcrypt.hash(password, 10),
            familyMembers: family
        });
        res.status(201).json({ token: makeToken(user), user: publicUser(user) });
    } catch (error) {
        // Handle a duplicate email caused by two simultaneous registration requests.
        if (error && error.code === 11000 && error.keyPattern && error.keyPattern.email) {
            return res.status(409).json({ message: "An account with this email already exists. Please sign in or use another email." });
        }
        console.error("Registration error:", error);
        res.status(500).json({ message: "Could not create your account. Please try again." });
    }
});

// POST /api/auth/login  (sign in)
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        const user = normalizedEmail && await User.findOne({ email: normalizedEmail }).collation(byEmail);
        if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
            return res.status(401).json({ message: "Email or password is incorrect." });
        }
        res.json({ token: makeToken(user), user: publicUser(user) });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Could not sign you in. Please try again." });
    }
});

// GET /api/auth/me  (checks a saved token)
router.get("/me", auth, async (req, res) => {
    const user = await User.findById(req.userId).select("-passwordHash");
    user ? res.json(user) : res.status(404).json({ message: "Account not found." });
});

module.exports = router;