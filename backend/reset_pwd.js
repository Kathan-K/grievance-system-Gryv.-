const sequelize = require('./config/database');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function resetPassword() {
    try {
        await sequelize.authenticate();
        const hashedPassword = await bcrypt.hash('student123', 10);
        const [updated] = await User.update(
            { password: hashedPassword, isVerified: true },
            { where: { email: 'kirthika.bt22@bitsathy.ac.in' } }
        );

        if (updated > 0) {
            console.log('Password reset successfully to: student123');
        } else {
            console.log('User not found or not updated.');
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

resetPassword();
