const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Admin Login
const attempts = new Map();
function rateLimit(req,res,next) {
    const now = Date.now(), key=req.ip;
    let entry=attempts.get(key);
    if (!entry || entry.expires<now) entry={count:0,expires:now+60000};
    entry.count++; attempts.set(key,entry);
    if(entry.count>20) return res.status(429).json({message:"Too many attempts. Try again in one minute."});
    next();
}
router.post("/login", rateLimit, async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() || !password || Buffer.byteLength(password)>72) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const admin = await Admin.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: admin._id, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h", algorithm: "HS256" }
        );

        res.json({
            message: "Login Successful",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Server Error"
        });
    }
});

// Protected Admin Profile
router.get("/profile", authMiddleware, (req, res) => {
    res.json({
        message: "Admin Profile",
        admin: req.admin
    });
});

module.exports = router;