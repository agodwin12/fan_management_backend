const axios = require("axios");

exports.sendSMS = async (to, message) => {
    try {
        const response = await axios.post(
            "https://rest.clicksend.com/v3/sms/send",
            {
                messages: [
                    {
                        source: "nodejs",
                        body: message,
                        to,
                    },
                ],
            },
            {
                auth: {
                    username: process.env.CLICKSEND_USERNAME,
                    password: process.env.CLICKSEND_API_KEY,
                },
            }
        );
        return response.data;
    } catch (err) {
        console.error("ClickSend Error:", err.response?.data || err.message);
        throw new Error("Failed to send SMS");
    }
};
