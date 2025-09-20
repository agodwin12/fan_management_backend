const { Model, DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");

module.exports = (sequelize) => {
    class Admin extends Model {
        async validPassword(password) {
            return bcrypt.compare(password, this.password);
        }
    }

    Admin.init(
        {
            id: {
                type: DataTypes.BIGINT,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            email: {
                type: DataTypes.STRING(100),
                allowNull: false,
                unique: true,
                validate: { isEmail: true },
            },
            password: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            created_at: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            modelName: "Admin",
            tableName: "admins",
            timestamps: false,
            hooks: {
                beforeCreate: async (admin) => {
                    admin.password = await bcrypt.hash(admin.password, 10);
                },
            },
        }
    );

    return Admin;
};
