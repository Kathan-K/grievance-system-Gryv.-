require('dotenv').config();
const sequelize = require('./config/database');
const Grievance = require('./models/Grievance');

async function test() {
  try {
    await sequelize.authenticate();
    console.log('Connect success.');
    
    const tableInfo = await sequelize.getQueryInterface().describeTable('Grievances');
    console.log('Grievances Columns:', Object.keys(tableInfo).join(', '));
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

test();
