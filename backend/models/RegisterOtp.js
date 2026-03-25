const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RegisterOtp = sequelize.define('RegisterOtp', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false
    },
    code: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    timestamps: true
});

module.exports = RegisterOtp;
