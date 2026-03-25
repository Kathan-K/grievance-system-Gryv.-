const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

console.log('Testing with User:', process.env.EMAIL_USER);
console.log('Testing with Pass:', process.env.EMAIL_PASS ? '****' : 'MISSING');

transporter.verify((error, success) => {
    if (error) {
        console.error('❌ SMTP Connection Error:', error);
        process.exit(1);
    } else {
        console.log('✅ SMTP Connection Verified');

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER, // Send to self for testing
            subject: 'Test Email from Grievance Portal',
            text: 'If you see this, email sending works!'
        };

        transporter.sendMail(mailOptions, (err, info) => {
            if (err) {
                console.error('❌ Send Error:', err);
                process.exit(1);
            } else {
                console.log('✅ Email Sent Successfully:', info.response);
                process.exit(0);
            }
        });
    }
});
