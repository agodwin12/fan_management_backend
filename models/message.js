const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
    class Message extends Model {
        static associate(models) {
            Message.belongsTo(models.Fan, { foreignKey: "fan_id", as: "fan" });
        }
    }

    Message.init(
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            fan_id: {
                type: DataTypes.BIGINT,
                allowNull: true,
            },
            channel: {
                type: DataTypes.ENUM("sms", "email", "whatsapp"),
                allowNull: false,
            },
            message: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            status: {
                type: DataTypes.ENUM("sent", "failed"),
                defaultValue: "sent",
            },
            created_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            modelName: "Message",
            tableName: "messages",
            timestamps: false,
        }
    );

    return Message;
};
