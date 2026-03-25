const mysql = require('mysql2/promise');
require('dotenv').config();

async function createDb() {
    const connection = await mysql.createConnection({
        host: process.env.MYSQL_HOST,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.MYSQL_DB}\`;`);
    console.log(`Database ${process.env.MYSQL_DB} ensures correctly.`);
    process.exit();
}

createDb().catch(err => {
    console.error(err);
    process.exit(1);
});
