const sequelize = require('./config/database');
const { QueryTypes } = require('sequelize');

async function inspect() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const [tables] = await sequelize.query("SHOW TABLES");
        for (const tableRow of tables) {
            const tableName = Object.values(tableRow)[0];
            console.log(`\n--- Table: ${tableName} ---`);
            
            const [columns] = await sequelize.query(`DESCRIBE ${tableName}`);
            console.log('Columns:', JSON.stringify(columns, null, 2));

            const [indexes] = await sequelize.query(`SHOW INDEX FROM ${tableName}`);
            console.log('Indexes:', JSON.stringify(indexes, null, 2));
        }
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();
    }
}

inspect();
