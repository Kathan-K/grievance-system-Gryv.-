const sequelize = require('./config/database');

async function fix() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        console.log('Adding specific unique indexes...');
        await sequelize.query('ALTER TABLE Users ADD UNIQUE INDEX users_email_unique (email)');
        await sequelize.query('ALTER TABLE Users ADD UNIQUE INDEX users_regNo_unique (regNo)');

        console.log('Done.');
    } catch (error) {
        console.error('Failed to add indexes:', error);
    } finally {
        await sequelize.close();
    }
}

fix();
