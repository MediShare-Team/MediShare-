
const mongoose = require("mongoose");

const familySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        relation: {
            type: String,
            required: true,
            trim: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },


        age: {
            type: Number,
            required: true,
            min: 0
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Family", familySchema);
