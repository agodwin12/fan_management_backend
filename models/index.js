const { Sequelize } = require("sequelize");
const dotenv = require("dotenv");

dotenv.config();

// Init sequelize
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASS,
    {
        host: process.env.DB_HOST,
        dialect: "mysql",
        logging: false,
    }
);

// Import models
const Fan = require("./fan")(sequelize);
const Message = require("./message")(sequelize);
const Admin = require("./admin")(sequelize); // ✅ include Admin

// const BatteryEntrepot = require("./BatteryEntrepot")(sequelize); // add later

// Collect models
const models = { Fan, Message, Admin };

// Setup associations
Object.values(models).forEach((model) => {
    if (model.associate) model.associate(models);
});

module.exports = { sequelize, ...models };
