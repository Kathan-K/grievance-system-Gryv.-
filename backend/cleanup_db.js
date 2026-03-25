const sequelize = require('./config/database');

async function cleanup() {
    try {
        await sequelize.authenticate();
        console.log('Connected to database.');

        const [indexes] = await sequelize.query("SHOW INDEX FROM Users");
        const indexesToDrop = indexes
            .filter(idx => idx.Key_name !== 'PRIMARY' && (idx.Key_name.startsWith('email') || idx.Key_name.startsWith('regNo')))
            .map(idx => idx.Key_name);

        console.log(`Found ${indexesToDrop.length} redundant indexes to drop:`, indexesToDrop);

        for (const indexName of indexesToDrop) {
            console.log(`Dropping index: ${indexName}`);
            await sequelize.query(`ALTER TABLE Users DROP INDEX ${indexName}`);
        }

        console.log('Cleanup complete.');
    } catch (error) {
        console.error('Cleanup failed:', error);
    } finally {
        await sequelize.close();
    }
}

cleanup();
