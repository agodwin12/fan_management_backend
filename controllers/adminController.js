const { Fan, Message } = require("../models");
const { Sequelize } = require("sequelize");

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

        const token = jwt.sign(
            { id: admin.id, email: admin.email },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({ success: true, token });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ success: false, message: "Login error" });
    }
};


// ✅ Total fans, grouped by city and country
exports.getFanStats = async (req, res) => {
    try {
        const fansByCity = await Fan.findAll({
            attributes: ["city", [Sequelize.fn("COUNT", Sequelize.col("id")), "count"]],
            group: ["city"],
        });

        const fansByCountry = await Fan.findAll({
            attributes: ["country", [Sequelize.fn("COUNT", Sequelize.col("id")), "count"]],
            group: ["country"],
        });

        const totalFans = await Fan.count();

        res.json({
            success: true,
            total: totalFans,
            byCity: fansByCity,
            byCountry: fansByCountry,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Error fetching fan stats" });
    }
};

// ✅ Messages sent stats
exports.getMessageStats = async (req, res) => {
    try {
        const messagesByChannel = await Message.findAll({
            attributes: ["channel", [Sequelize.fn("COUNT", Sequelize.col("id")), "count"]],
            group: ["channel"],
        });

        const messagesByStatus = await Message.findAll({
            attributes: ["status", [Sequelize.fn("COUNT", Sequelize.col("id")), "count"]],
            group: ["status"],
        });

        const totalMessages = await Message.count();

        res.json({
            success: true,
            total: totalMessages,
            byChannel: messagesByChannel,
            byStatus: messagesByStatus,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Error fetching message stats" });
    }
};
