const { sendSMS } = require("../services/atSMSService");
const { sendEmail } = require("../services/emailService");
const { sendWhatsApp } = require("../services/whatsappService");
const { Message, Fan } = require("../models");


exports.sendMessage = async (req, res) => {
    try {
        const { channel, to, subject, message } = req.body;

        if (!channel || !to || !message) {
            return res.status(400).json({ success: false, message: "Missing required fields" });
        }

        let result;
        switch (channel) {
            case "sms":
                result = await sendSMS(to, message);
                break;
            case "email":
                result = await sendEmail(to, subject || "Message from Artist", message);
                break;
            case "whatsapp":
                result = await sendWhatsApp(to, message);
                break;
            default:
                return res.status(400).json({ success: false, message: "Invalid channel" });
        }

        // ✅ Save message record in DB
        await Message.create({
            fan_id: null, // if fan exists, you can attach fan_id here
            channel,
            message,
            status: "sent",
            created_at: new Date(),
        });

        res.json({ success: true, channel, result });
    } catch (err) {
        console.error("Send message error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};


exports.sendBulkMessage = async (req, res) => {
    try {
        const { channel, subject, message, city, country } = req.body;

        // Filter fans
        let where = {};
        if (city) where.city = { [Op.like]: `%${city}%` };
        if (country) where.country = { [Op.like]: `%${country}%` };

        const fans = await Fan.findAll({ where });

        if (!fans.length) {
            return res.status(404).json({ success: false, message: "No fans found" });
        }

        let results = [];

        for (const fan of fans) {
            try {
                let sendResult;

                switch (channel) {
                    case "sms":
                        sendResult = await sendSMS(fan.phone_number, message);
                        break;
                    case "email":
                        sendResult = await sendEmail(
                            fan.email,
                            subject || "Message from Artist",
                            message
                        );
                        break;
                    case "whatsapp":
                        sendResult = await sendWhatsApp(fan.whatsapp_number, message);
                        break;
                }

                // Save message log
                await Message.create({
                    fan_id: fan.id,
                    channel,
                    message,
                    status: "sent",
                });

                results.push({ fan: fan.full_name, status: "sent" });
            } catch (err) {
                await Message.create({
                    fan_id: fan.id,
                    channel,
                    message,
                    status: "failed",
                });
                results.push({ fan: fan.full_name, status: "failed" });
            }
        }

        res.json({ success: true, channel, results });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Bulk send error" });
    }
};

exports.getMessageHistory = async (req, res) => {
    try {
        const { page = 1, limit = 10, channel, status, search } = req.query;
        const offset = (page - 1) * limit;

        let where = {};
        if (channel) where.channel = channel;
        if (status) where.status = status;
        if (search) {
            where.message = { [Op.like]: `%${search}%` };
        }

        const { count, rows } = await Message.findAndCountAll({
            where,
            include: [
                {
                    model: Fan,
                    as: "fan",
                    attributes: ["full_name", "email", "phone_number", "whatsapp_number"],
                },
            ],
            order: [["created_at", "DESC"]],
            limit: parseInt(limit),
            offset: parseInt(offset),
        });

        res.json({
            success: true,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit),
            totalMessages: count,
            data: rows,
        });
    } catch (err) {
        console.error("Message history error:", err);
        res.status(500).json({ success: false, message: "Error fetching message history" });
    }
};