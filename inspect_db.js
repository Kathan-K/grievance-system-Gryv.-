const sequelize = require('./backend/config/database');
const { QueryTypes } = require('sequelize');

async function inspect() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const tables = await sequelize.query("SHOW TABLES", { type: QueryTypes.SELECT });
        console.log('Tables:', tables);

        for (const table of Object.values(tables[0])) {
            const indexes = await sequelize.query(`SHOW INDEX FROM ${table}`, { type: QueryTypes.SELECT });
            console.log(`Indexes for ${table}:`, indexes);
        }
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();
    }
}

inspect();
