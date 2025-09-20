const jwt = require("jsonwebtoken");
const { Admin } = require("../models");
const { Op } = require("sequelize");


exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await Admin.findOne({ where: { email } });

        if (!admin) {
            return res.status(401).json({ success: false, message: "Admin not found" });
        }

        const isValid = await admin.validPassword(password);
        if (!isValid) {
            return res.status(401).json({ success: false, message: "Invalid password" });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ success: false, message: "JWT_SECRET not set" });
        }

        const token = jwt.sign(
            { id: admin.id, email: admin.email },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({ success: true, token });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ success: false, message: "Login error", error: err.message });
    }
};
