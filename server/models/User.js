
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    age: { type: Number, required: true, min: 1, max: 120 },
    weight: { type: Number, required: true, min: 1 },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },

    // Existing accounts remain verified.
    isEmailVerified: { type: Boolean, default: true },

    medicines: [{ name: String, dose: String, time: String }],
    routine: {
        wakeTime: String,
        bedTime: String,
        meals: String,
        reminder: String,
        forgets: String
    },
    familyMembers: [{ name: String, phone: String, relation: String }]
}, { timestamps: true });

// Multiple users may share a name.
// Email addresses must be unique, ignoring upper/lower case.
userSchema.index(
    { email: 1 },
    { unique: true, collation: { locale: "en", strength: 2 } }
);

module.exports = mongoose.model("User", userSchema);
