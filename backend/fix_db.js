require('dotenv').config();
const sequelize = require('./config/database');

async function fix() {
  try {
    await sequelize.authenticate();
    console.log('Connection established.');
    
    // Add missing columns manually
    try { await sequelize.query("ALTER TABLE Grievances ADD COLUMN priority ENUM('Low', 'Normal', 'High') DEFAULT 'Normal'"); console.log('Column "priority" added.'); } catch(e) {}
    try { await sequelize.query("ALTER TABLE Grievances ADD COLUMN subCategory VARCHAR(255)"); console.log('Column "subCategory" added.'); } catch(e) {}
    try { await sequelize.query("ALTER TABLE Grievances ADD COLUMN type ENUM('personal', 'public') DEFAULT 'personal'"); console.log('Column "type" added.'); } catch(e) {}
    
    console.log('Database manual schema update complete.');
    
  } catch (error) {
    console.error('Error adding column:', error.message);
    if (error.message.includes('Duplicate column name')) {
        console.log('Column already exists.');
    }
  } finally {
    await sequelize.close();
  }
}

fix();
