const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");
const connectDB = require("./config/db");

dotenv.config();

const createAdmin = async () => {
    try {
        await connectDB();

        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!password || password.length < 12 || Buffer.byteLength(password)>72 ||
            password === "REPLACE_WITH_STRONG_PASSWORD") {
            throw new Error("Set a strong admin password in .env");
        }

        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            console.log("Admin already exists");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await Admin.create({
            name,
            email,
            password: hashedPassword
        });

        console.log("Admin Created Successfully");
        console.log("Email:", email);

    } catch (error) {
        console.error(error.message);
        process.exitCode=1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();