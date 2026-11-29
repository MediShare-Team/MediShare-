
const express = require("express");
const router = express.Router();

const Family = require("../models/Family");
const auth = require("../Middleware/auth");

// Require login for ALL family routes
router.use(auth);

// 1. ADD FAMILY MEMBER
router.post("/", async (req, res) => {
    try {
        const { name, relation, age, email } = req.body;

        const member = new Family({
            name,
            relation,
            age,
            email,
            user: req.userId
        });

        const savedMember = await member.save();

        res.status(201).json({
            message: "Family member added successfully!",
            member: savedMember
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 2. GET ALL FAMILY MEMBERS
router.get("/", async (req, res) => {
    try {
        const members = await Family.find({
            user: req.userId
        }).sort({ createdAt: 1 });

        res.status(200).json(members);
    } catch (error) {
        res.status(500).json({
            message: "Unable to load family members."
        });
    }
});

// 3. GET FAMILY MEMBER BY ID
router.get("/:id", async (req, res) => {
    try {
        const member = await Family.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!member) {
            return res.status(404).json({
                message: "Family member not found."
            });
        }

        res.status(200).json(member);
    } catch (error) {
        res.status(400).json({
            message: "Invalid family member ID."
        });
    }
});

// 4. UPDATE FAMILY MEMBER
router.put("/:id", async (req, res) => {
    try {
        const { name, relation, age, email } = req.body;

        const member = await Family.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.userId
            },
            {
                name,
                relation,
                age,
                email
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!member) {
            return res.status(404).json({
                message: "Family member not found."
            });
        }

        res.status(200).json({
            message: "Family member updated successfully!",
            member
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 5. DELETE FAMILY MEMBER
router.delete("/:id", async (req, res) => {
    try {
        const member = await Family.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!member) {
            return res.status(404).json({
                message: "Family member not found."
            });
        }

        res.status(200).json({
            message: "Family member deleted successfully!"
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;