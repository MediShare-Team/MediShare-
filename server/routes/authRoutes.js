
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const EmailOtp = require("../models/EmailOtp");
const auth = require("../Middleware/auth");
const sendOtpEmail = require("../utils/mailer");

const router = express.Router();

const byEmail = { locale: "en", strength: 2 };

const makeToken = (user) =>
    jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

const publicUser = (u) => ({
    id: u._id,
    name: u.name,
    age: u.age,
    weight: u.weight,
    phone: u.phone,
    email: u.email
});

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : "";

const hashOtp = (otp) =>
    crypto
        .createHmac("sha256", process.env.JWT_SECRET)
        .update(otp)
        .digest("hex");

const OTP_EXPIRY = 5 * 60 * 1000;
const RESEND_COOLDOWN = 60 * 1000;
const MAX_ATTEMPTS = 5;

const generateOtp = () =>
    crypto.randomInt(100000, 1000000).toString();

// Create and email an OTP.
async function createAndSendOtp(email, purpose, pendingData = null) {
    const now = new Date();

    const existing = await EmailOtp.findOne({ email, purpose });

    if (
        existing &&
        now - existing.lastSentAt < RESEND_COOLDOWN
    ) {
        return false;
    }

    const otp = generateOtp();

    await EmailOtp.findOneAndUpdate(
        { email, purpose },
        {
            $set: {
                otpHash: hashOtp(otp),
                expiresAt: new Date(Date.now() + OTP_EXPIRY),
                attempts: 0,
                lastSentAt: now,
                pendingData
            }
        },
        {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true
        }
    );

    try {
        await sendOtpEmail(
            email,
            otp,
            purpose === "reset" ? "reset" : "verification"
        );
    } catch (error) {
        await EmailOtp.deleteOne({
            email,
            purpose,
            otpHash: hashOtp(otp)
        });

        throw error;
    }

    return true;
}

// Check an OTP and count incorrect attempts.
async function verifyOtp(email, purpose, enteredOtp) {
    const record = await EmailOtp.findOne({ email, purpose });

    if (!record) {
        return { error: "OTP not found. Please request a new one." };
    }

    if (record.expiresAt <= new Date()) {
        await EmailOtp.deleteOne({ _id: record._id });
        return { error: "OTP expired. Please request a new one." };
    }

    if (record.attempts >= MAX_ATTEMPTS) {
        await EmailOtp.deleteOne({ _id: record._id });
        return { error: "Too many incorrect attempts. Request a new OTP." };
    }

    const enteredHash = hashOtp(enteredOtp);

    const matches = crypto.timingSafeEqual(
        Buffer.from(record.otpHash, "hex"),
        Buffer.from(enteredHash, "hex")
    );

    if (!matches) {
        record.attempts += 1;

        if (record.attempts >= MAX_ATTEMPTS) {
            await EmailOtp.deleteOne({ _id: record._id });
            return { error: "Too many incorrect attempts. Request a new OTP." };
        }

        await record.save();

        return {
            error: `Incorrect OTP. ${MAX_ATTEMPTS - record.attempts} attempts remaining.`
        };
    }

    return { record };
}


// ==========================================
// 1. SIGNUP - SEND OTP
// POST /api/auth/register
// ==========================================

router.post("/register", async (req, res) => {
    try {
        const {
            name,
            password,
            age,
            weight,
            phone,
            email,
            medicines = [],
            routine = {},
            family = []
        } = req.body;

        const normalizedEmail = normalizeEmail(email);

        if (
            !name ||
            !password ||
            password.length < 6 ||
            !age ||
            !weight ||
            !phone ||
            !normalizedEmail
        ) {
            return res.status(400).json({
                message: "Please fill in all details. Password needs at least 6 characters."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        }).collation(byEmail);

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists. Please sign in."
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const pendingData = {
            name: name.trim(),
            passwordHash,
            age: Number(age),
            weight: Number(weight),
            phone,
            medicines,
            routine,
            family
        };

        const sent = await createAndSendOtp(
            normalizedEmail,
            "signup",
            pendingData
        );

        if (!sent) {
            return res.status(429).json({
                message: "Please wait 60 seconds before requesting another OTP."
            });
        }

        res.json({
            message: "OTP sent successfully. Please check your email."
        });

    } catch (error) {
        console.error("Signup OTP error:", error);

        res.status(500).json({
            message: "Could not send signup OTP. Please try again."
        });
    }
});


// ==========================================
// 2. SIGNUP - VERIFY OTP AND CREATE ACCOUNT
// POST /api/auth/verify-signup-otp
// ==========================================

router.post("/verify-signup-otp", async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        const otp = String(req.body.otp || "");

        if (!email || !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                message: "Enter a valid six-digit OTP."
            });
        }

        const result = await verifyOtp(email, "signup", otp);

        if (result.error) {
            return res.status(400).json({
                message: result.error
            });
        }

        const pending = result.record.pendingData;

        if (!pending) {
            return res.status(400).json({
                message: "Signup details not found. Please register again."
            });
        }

        const user = await User.create({
            name: pending.name,
            passwordHash: pending.passwordHash,
            age: pending.age,
            weight: pending.weight,
            phone: pending.phone,
            email,
            medicines: pending.medicines,
            routine: pending.routine,
            familyMembers: pending.family,
            isEmailVerified: true
        });

        await EmailOtp.deleteOne({ _id: result.record._id });

        res.status(201).json({
            message: "Email verified and account created successfully.",
            token: makeToken(user),
            user: publicUser(user)
        });

    } catch (error) {
        if (error && error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists. Please sign in."
            });
        }

        console.error("Signup verification error:", error);

        res.status(500).json({
            message: "Could not verify your account. Please try again."
        });
    }
});


// ==========================================
// 3. LOGIN - EXISTING FUNCTIONALITY
// POST /api/auth/login
// ==========================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const normalizedEmail = normalizeEmail(email);

        const user = normalizedEmail &&
            await User.findOne({
                email: normalizedEmail
            }).collation(byEmail);

        if (
            !user ||
            !(await bcrypt.compare(password || "", user.passwordHash))
        ) {
            return res.status(401).json({
                message: "Email or password is incorrect."
            });
        }

        res.json({
            token: makeToken(user),
            user: publicUser(user)
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Could not sign you in. Please try again."
        });
    }
});


// ==========================================
// 4. FORGOT PASSWORD - SEND OTP
// POST /api/auth/forgot-password
// ==========================================

router.post("/forgot-password", async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);

        if (!email) {
            return res.status(400).json({
                message: "Please enter your email address."
            });
        }

        const user = await User.findOne({
            email
        }).collation(byEmail);

        // Same response whether or not the account exists.
        if (user) {
            await createAndSendOtp(email, "reset");
        }

        res.json({
            message: "If an account exists with this email, a password-reset OTP has been sent."
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        res.status(500).json({
            message: "Could not process your request. Please try again."
        });
    }
});


// ==========================================
// 5. RESET PASSWORD - VERIFY OTP
// POST /api/auth/reset-password
// ==========================================

router.post("/reset-password", async (req, res) => {
    try {
        const email = normalizeEmail(req.body.email);
        const otp = String(req.body.otp || "");
        const newPassword = req.body.newPassword || "";

        if (
            !email ||
            !/^\d{6}$/.test(otp) ||
            newPassword.length < 6
        ) {
            return res.status(400).json({
                message: "Enter your email, valid six-digit OTP, and a password of at least 6 characters."
            });
        }

        const result = await verifyOtp(email, "reset", otp);

        if (result.error) {
            return res.status(400).json({
                message: result.error
            });
        }

        const user = await User.findOne({
            email
        }).collation(byEmail);

        if (!user) {
            await EmailOtp.deleteOne({ _id: result.record._id });

            return res.status(404).json({
                message: "Account not found."
            });
        }

        user.passwordHash = await bcrypt.hash(newPassword, 10);

        await user.save();

        await EmailOtp.deleteOne({ _id: result.record._id });

        res.json({
            message: "Password reset successfully. You can now sign in."
        });

    } catch (error) {
        console.error("Password reset error:", error);

        res.status(500).json({
            message: "Could not reset your password. Please try again."
        });
    }
});


// ==========================================
// 6. GET USER DETAILS - EXISTING FUNCTIONALITY
// GET /api/auth/me
// ==========================================

router.get("/me", auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("-passwordHash");

        user
            ? res.json(user)
            : res.status(404).json({
                message: "Account not found."
            });

    } catch (error) {
        console.error("Get user error:", error);

        res.status(500).json({
            message: "Could not retrieve account details."
        });
    }
});

module.exports = router;
