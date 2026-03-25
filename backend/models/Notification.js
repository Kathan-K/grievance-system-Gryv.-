const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Notification = sequelize.define('Notification', {
    message: {
        type: DataTypes.STRING,
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('status_change', 'new_solution', 'system_alert'),
        defaultValue: 'status_change'
    },
    isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    recipientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    relatedGrievanceId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Grievances',
            key: 'id'
        }
    }
}, {
    timestamps: true
});

module.exports = Notification;
