const sequelize = require('./config/database');

async function fix() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        console.log('Adding missing regNo column...');
        // We use try-catch specifically for the column addition in case it somehow exists
        try {
            await sequelize.query('ALTER TABLE Users ADD COLUMN regNo VARCHAR(255) AFTER name');
            console.log('Column regNo added.');
        } catch (e) {
            console.log('Column regNo might already exist or error:', e.message);
        }

        console.log('Adding unique index for regNo...');
        try {
            await sequelize.query('ALTER TABLE Users ADD UNIQUE INDEX users_regNo_unique (regNo)');
            console.log('Index users_regNo_unique added.');
        } catch (e) {
            console.log('Index might already exist or error:', e.message);
        }

        console.log('Done.');
    } catch (error) {
        console.error('Failed to fix schema:', error);
    } finally {
        await sequelize.close();
    }
}

fix();
