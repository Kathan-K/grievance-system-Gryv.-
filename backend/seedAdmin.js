const bcrypt = require('bcryptjs');
const User = require('./models/User');
const sequelize = require('./config/database');

const createAdmin = async () => {
    try {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({
            name: 'System Administrator',
            email: 'admin@test.com',
            password: hashedPassword,
            role: 'admin'
        });
        console.log('Admin account created successfully: admin@test.com / admin123');
        process.exit(0);
    } catch (err) {
        console.error('Error creating admin:', err.message);
        process.exit(1);
    }
};

createAdmin();
