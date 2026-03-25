const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Grievance = sequelize.define('Grievance', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    category: {
        type: DataTypes.STRING,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('Pending', 'Approved', 'Rejected', 'In Progress', 'Resolved'),
        defaultValue: 'Pending'
    },
    solution: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    satisfaction: {
        type: DataTypes.ENUM('Excellent', 'Good', 'Average', 'Poor', 'None'),
        defaultValue: 'None'
    },
    reopenFlag: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    visibility: {
        type: DataTypes.ENUM('public', 'private'),
        allowNull: false
    },
    // Using JSON for votes to keep it simple for now, as in Mongoose array
    votes: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    priority: {
        type: DataTypes.ENUM('Low', 'Normal', 'High'),
        defaultValue: 'Normal'
    },
    subCategory: {
        type: DataTypes.STRING,
        allowNull: true
    },
    type: {
        type: DataTypes.ENUM('personal', 'public'),
        defaultValue: 'personal'
    },
    createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    attachments: {
        type: DataTypes.JSON,
        defaultValue: []
    }
}, {
    timestamps: true
});

module.exports = Grievance;

