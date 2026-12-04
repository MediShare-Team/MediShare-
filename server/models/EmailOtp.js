
const mongoose = require("mongoose");

const emailOtpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    purpose: {
        type: String,
        required: true,
        enum: ["signup", "reset"]
    },

    otpHash: {
        type: String,
        required: true
    },

    expiresAt: {
        type: Date,
        required: true
    },

    attempts: {
        type: Number,
        default: 0
    },

    lastSentAt: {
        type: Date,
        default: Date.now
    },

    pendingData: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    }
});

// Automatically delete expired OTP documents.
emailOtpSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// Only one active OTP per email and purpose.
emailOtpSchema.index(
    { email: 1, purpose: 1 },
    { unique: true }
);

module.exports = mongoose.model("EmailOtp", emailOtpSchema);
