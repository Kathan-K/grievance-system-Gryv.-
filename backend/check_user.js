const sequelize = require('./config/database');
const User = require('./models/User');

async function checkUser() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        const user = await User.findOne({ where: { email: 'kirthika.bt22@bitsathy.ac.in' } });
        if (user) {
            console.log('User found:', JSON.stringify({
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified
            }, null, 2));
        } else {
            console.log('User NOT found.');
            const allUsers = await User.findAll({ attributes: ['email', 'role'] });
            console.log('Existing users:', allUsers.map(u => u.email));
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

checkUser();
