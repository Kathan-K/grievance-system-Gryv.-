require('dotenv').config({ path: './backend/.env' });
const sequelize = require('./backend/config/database');
const Grievance = require('./backend/models/Grievance');
const User = require('./backend/models/User');

async function test() {
  try {
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');
    
    // Check table structure
    const [results] = await sequelize.query("DESCRIBE Grievances");
    console.log('Grievances Table Structure:', JSON.stringify(results, null, 2));
    
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  } finally {
    await sequelize.close();
  }
}

test();
