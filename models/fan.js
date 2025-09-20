const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
    class Fan extends Model {
        static associate(models) {
            // Example: if later you add Messages
            // Fan.hasMany(models.Message, { foreignKey: "fan_id", as: "messages" });
        }
    }

    Fan.init(
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            full_name: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            phone_number: {
                type: DataTypes.STRING(20),
                allowNull: true,
            },
            whatsapp_number: {
                type: DataTypes.STRING(20),
                allowNull: true,
            },
            email: {
                type: DataTypes.STRING(100),
                allowNull: true,
                validate: {
                    isEmail: true,
                },
            },
            city: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            country: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            created_at: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            modelName: "Fan",
            tableName: "fans",
            timestamps: false, // ✅ since table already has created_at
        }
    );

    return Fan;
};
