const { Fan } = require("../models");
const ExcelJS = require("exceljs");
const { Op } = require("sequelize");


// Create new fan
exports.addFan = async (req, res) => {
    try {
        const fan = await Fan.create(req.body);
        res.status(201).json({ success: true, data: fan });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error creating fan" });
    }
};

// Get all fans
exports.getFans = async (req, res) => {
    try {
        const fans = await Fan.findAll({ order: [["created_at", "DESC"]] });
        res.json({ success: true, data: fans });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching fans" });
    }
};

// Get single fan
exports.getFanById = async (req, res) => {
    try {
        const fan = await Fan.findByPk(req.params.id);
        if (!fan) return res.status(404).json({ success: false, message: "Fan not found" });
        res.json({ success: true, data: fan });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error fetching fan" });
    }
};

// Delete fan
exports.deleteFan = async (req, res) => {
    try {
        const deleted = await Fan.destroy({ where: { id: req.params.id } });
        if (!deleted) return res.status(404).json({ success: false, message: "Fan not found" });
        res.json({ success: true, message: "Fan deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error deleting fan" });
    }
};


exports.updateFan = async (req, res) => {
    try {
        const id = req.params.id;

        const [updated] = await Fan.update(req.body, { where: { id } });

        if (!updated) {
            return res.status(404).json({ success: false, message: "Fan not found" });
        }

        const fan = await Fan.findByPk(id);
        res.json({ success: true, data: fan });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error updating fan" });
    }
};


// ✅ Get all fans (with filters)
exports.getFans = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, city, country, type } = req.query;

        const offset = (page - 1) * limit;

        let where = {};

        // Search by name or email
        if (search) {
            where[Op.or] = [
                { full_name: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } },
                { phone_number: { [Op.like]: `%${search}%` } },
                { whatsapp_number: { [Op.like]: `%${search}%` } },
            ];
        }

        if (city) where.city = { [Op.like]: `%${city}%` };
        if (country) where.country = { [Op.like]: `%${country}%` };

        if (type === "whatsapp") where.whatsapp_number = { [Op.ne]: null };
        if (type === "email") where.email = { [Op.ne]: null };
        if (type === "phone") where.phone_number = { [Op.ne]: null };

        const { count, rows } = await Fan.findAndCountAll({
            where,
            offset: parseInt(offset),
            limit: parseInt(limit),
            order: [["created_at", "DESC"]],
        });

        res.json({
            success: true,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit),
            totalFans: count,
            data: rows,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error fetching fans" });
    }
};


// ✅ Export to Excel
exports.exportFansExcel = async (req, res) => {
    try {
        const fans = await Fan.findAll();

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Fans");

        // Define headers
        worksheet.columns = [
            { header: "ID", key: "id", width: 10 },
            { header: "Full Name", key: "full_name", width: 25 },
            { header: "Email", key: "email", width: 30 },
            { header: "Phone", key: "phone_number", width: 20 },
            { header: "WhatsApp", key: "whatsapp_number", width: 20 },
            { header: "Location", key: "location", width: 25 },
            { header: "Created At", key: "created_at", width: 20 },
        ];

        // Add rows
        fans.forEach((fan) => {
            worksheet.addRow({
                id: fan.id,
                full_name: fan.full_name,
                email: fan.email,
                phone_number: fan.phone_number,
                whatsapp_number: fan.whatsapp_number,
                location: fan.location,
                created_at: fan.created_at,
            });
        });

        // Set response headers for Excel file
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader("Content-Disposition", "attachment; filename=fans.xlsx");

        await workbook.xlsx.write(res);
        res.end();
    } catch (err) {
        console.error("Excel export error:", err);
        res.status(500).json({ success: false, message: "Error exporting fans" });
    }
};

// ✅ Export to CSV
exports.exportFansCSV = async (req, res) => {
    try {
        const fans = await Fan.findAll({ raw: true });
        const fields = ["id", "full_name", "phone_number", "whatsapp_number", "email", "city", "country", "created_at"];
        const parser = new Parser({ fields });
        const csv = parser.parse(fans);

        res.header("Content-Type", "text/csv");
        res.attachment("fans.csv");
        return res.send(csv);
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error exporting CSV" });
    }
};