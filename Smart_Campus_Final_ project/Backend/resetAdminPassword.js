require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");
const connectDB = require("./config/db");

const resetPassword = async () => {
    try {
        await connectDB();

        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!password || password.length < 12 || Buffer.byteLength(password)>72 ||
            password === "YOUR_NEW_STRONG_PASSWORD") {
            throw new Error("Set a strong password in .env");
        }

        const admin = await Admin.findOne({ email });

        if (!admin) {
            throw new Error("Admin not found");
        }

        admin.password = await bcrypt.hash(password, 12);
        await admin.save();

        console.log("Admin Password Reset Successfully");

    } catch (error) {
        console.error(error.message);
        process.exitCode=1;
    } finally {
        await mongoose.disconnect();
    }
};

resetPassword();