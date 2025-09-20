const axios = require("axios");

exports.sendWhatsApp = async (to, message) => {
    try {
        const url = `https://api.ultramsg.com/${process.env.ULTRAMSG_INSTANCE}/messages/chat`;
        const response = await axios.post(url, {
            token: process.env.ULTRAMSG_TOKEN,
            to,
            body: message,
        });
        return response.data;
    } catch (err) {
        console.error("UltraMsg Error:", err.response?.data || err.message);
        throw new Error("Failed to send WhatsApp");
    }
};
