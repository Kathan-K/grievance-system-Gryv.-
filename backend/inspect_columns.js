const sequelize = require('./config/database');
const { QueryTypes } = require('sequelize');

async function inspect() {
    try {
        await sequelize.authenticate();
        const [columns] = await sequelize.query("DESCRIBE Users");
        console.log('--- Users Table Columns ---');
        console.log(JSON.stringify(columns, null, 2));
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

inspect();
