const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Verify connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.error('[EMAIL_SERVICE] ❌ SMTP Connection Error:', error);
    } else {
        console.log('[EMAIL_SERVICE] ✅ SMTP Connection Verified');
    }
});

const sendResetEmail = async (email, code) => {
    const mailOptions = {
        from: `"Student Grievance Portal" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Password Reset Code - Student Grievance Portal',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; rounded: 10px;">
                <h2 style="color: #3b82f6; text-align: center;">Password Reset Request</h2>
                <p>Hello,</p>
                <p>You requested to reset your password for the Student Grievance Portal. Please use the following 6-digit verification code to proceed:</p>
                <div style="background-color: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e293b; border-radius: 8px; margin: 20px 0;">
                    ${code}
                </div>
                <p>This code will expire shortly. If you did not request this, please ignore this email or contact support.</p>
                <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
                <p style="font-size: 12px; color: #64748b; text-align: center;">
                    © 2026 Student Grievance Portal. All rights reserved.
                </p>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Email send error:', error);
        throw new Error('Failed to send reset email');
    }
};

const sendRegistrationOtpEmail = async (email, code) => {
    const mailOptions = {
        from: `"Student Grievance Portal" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Email Verification Code - Student Grievance Portal',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                <h2 style="color: #6366f1; text-align: center;">Verify Your Identity</h2>
                <p>Hello,</p>
                <p>Thank you for signing up for the Student Grievance Portal. Please use the following 4-digit verification code to complete your registration:</p>
                <div style="background-color: #f8fafc; padding: 20px; text-align: center; font-size: 40px; font-weight: 900; letter-spacing: 12px; color: #6366f1; border-radius: 12px; border: 2px solid #e2e8f0; margin: 20px 0;">
                    ${code}
                </div>
                <p>Wait! This code is private. Do not share it with anyone.</p>
                <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
                <p style="font-size: 12px; color: #64748b; text-align: center;">
                    © 2026 Student Grievance Portal. All rights reserved.
                </p>
            </div>
        `
    };

    try {
        console.log(`[EMAIL] Attempting to send Register OTP to: ${email}`);
        const info = await transporter.sendMail(mailOptions);
        console.log(`[EMAIL] 📨 Register OTP sent to ${email}. Response: ${info.response}`);
        return true;
    } catch (error) {
        console.error(`[EMAIL] ❌ Registration OTP send error for ${email}:`, error);
        throw new Error('Failed to send verification email');
    }
};

const sendWelcomeEmail = async (email, name) => {
    const mailOptions = {
        from: `"Student Grievance Portal" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Welcome to the Student Grievance Portal! ✨',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                <h2 style="color: #10b981; text-align: center;">Registration Successful!</h2>
                <p>Dear <strong>${name}</strong>,</p>
                <p>Your account has been successfully verified. You now have full access to the Student Grievance Portal.</p>
                <p>You can now submit grievances, track their progress, and contribute to a more transparent campus environment.</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="http://localhost:5173/login" style="background-color: #6366f1; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">Login to your Dashboard</a>
                </div>
                <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
                <p style="font-size: 12px; color: #64748b; text-align: center;">
                    © 2026 Student Grievance Portal. All rights reserved.
                </p>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Welcome email send error:', error);
    }
};

module.exports = { sendResetEmail, sendRegistrationOtpEmail, sendWelcomeEmail };
