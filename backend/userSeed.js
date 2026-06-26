const mongoose = require('mongoose');
const User = require("./models/user");
const bcrypt = require('bcrypt');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') }); 
const registerAdmin = async () => {
    try {
        console.log("Attempting to connect to:", process.env.MONGO_URI);
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected Successfully to Database.");
        await User.deleteOne({ email: "admin@gmail.com" });
        console.log("Old admin data cleared.");
        const hashPassword = await bcrypt.hash("admin", 10);
        const admin = new User({
            name: "Admin",
            email: "admin@gmail.com",
            password: hashPassword,
            role: "admin",
        });
        const savedAdmin = await admin.save();
        console.log("Admin created successfully! ID:", savedAdmin._id);
    } catch (err) {
        console.error("Critical Seeding Error:", err);
    } finally {
        await mongoose.connection.close();
        console.log("Database connection closed.");
        process.exit(0);
    }
};
registerAdmin();