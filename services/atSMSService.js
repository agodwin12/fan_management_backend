const axios = require("axios");

const AT_USERNAME = process.env.AT_USERNAME;
const AT_API_KEY = process.env.AT_API_KEY;

exports.sendSMS = async (to, message) => {
    try {
        // Debug logs
        console.log("📨 Sending SMS with Africa's Talking...");
        console.log("👉 Username:", AT_USERNAME);
        console.log(
            "👉 API Key:",
            AT_API_KEY ? AT_API_KEY.slice(0, 6) + "..." + AT_API_KEY.slice(-4) : "NOT SET"
        );
        console.log("👉 To:", to);
        console.log("👉 Message:", message);

        const payload = new URLSearchParams();
        payload.append("username", AT_USERNAME);
        payload.append("to", to);
        payload.append("message", message);

        const response = await axios.post(
            "https://api.africastalking.com/version1/messaging",
            payload.toString(),
            {
                headers: {
                    apikey: AT_API_KEY,
                    "Content-Type": "application/x-www-form-urlencoded",
                },
            }
        );

        console.log("✅ SMS API Response:", response.data);
        return response.data;
    } catch (err) {
        console.error("❌ Africa's Talking SMS error:", err.response?.data || err.message);
        throw new Error("Failed to send SMS via Africa’s Talking");
    }
};
