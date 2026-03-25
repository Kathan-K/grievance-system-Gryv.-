const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const ResetCode = require('../models/ResetCode');
const RegisterOtp = require('../models/RegisterOtp');
const { sendResetEmail, sendRegistrationOtpEmail, sendWelcomeEmail } = require('../utils/email');

// Storage for profile photos
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

// Register
router.post('/register', upload.single('profilePhoto'), async (req, res) => {
    try {
        const { name, email, password, role, department, adminId } = req.body;
        const existingUser = await User.findOne({ where: { email } });

        if (existingUser) {
            if (existingUser.isVerified) {
                return res.status(400).json({ message: 'This account is already registered.' });
            }
            // If not verified, update their info and resend OTP
            const hashedPassword = await bcrypt.hash(password, 10);
            await existingUser.update({
                name,
                password: hashedPassword,
                role: role || 'student',
                department: role === 'admin' ? department : null,
                adminId: role === 'admin' ? adminId : null,
                profilePhoto: req.file ? `/uploads/${req.file.filename}` : existingUser.profilePhoto
            });
        } else {
            const hashedPassword = await bcrypt.hash(password, 10);
            await User.create({
                name,
                email,
                password: hashedPassword,
                role: role || 'student',
                department: role === 'admin' ? department : null,
                adminId: role === 'admin' ? adminId : null,
                profilePhoto: req.file ? `/uploads/${req.file.filename}` : null,
                isVerified: false
            });
        }

        // Generate 4-digit OTP
        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        console.log(`[AUTH] Generated OTP ${otp} for ${email}`);
        await RegisterOtp.destroy({ where: { email } });
        await RegisterOtp.create({ email, code: otp });

        // Send OTP email
        console.log(`[AUTH] Attempting to send OTP email to ${email}...`);
        await sendRegistrationOtpEmail(email, otp);
        console.log(`[AUTH] OTP email sent successfully to ${email}`);

        res.status(201).json({ message: 'Registration initiated. Please verify your email.', requireVerification: true, email });
    } catch (err) {
        console.error('[AUTH_REGISTER] Error:', err);
        res.status(500).json({ message: err.message || 'Server error during registration' });
    }
});

// Verify Registration
router.post('/verify-registration', async (req, res) => {
    try {
        const { email, code } = req.body;
        const otpEntry = await RegisterOtp.findOne({ where: { email, code } });

        if (!otpEntry) {
            return res.status(400).json({ message: 'Invalid or expired verification code' });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: 'User not found' });

        await user.update({ isVerified: true });
        await RegisterOtp.destroy({ where: { id: otpEntry.id } });

        // Send Welcome Email
        await sendWelcomeEmail(email, user.name);

        res.json({ message: 'Account verified successfully! You can now log in.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password, role, adminId } = req.body;

        let user;
        if (role === 'admin' && adminId) {
            user = await User.findOne({ where: { adminId, role: 'admin' } });
        } else {
            user = await User.findOne({ where: { email } });
        }

        if (!user) return res.status(400).json({ message: 'User not found' });

        if (!user.isVerified) {
            return res.status(403).json({ message: 'Please verify your email address before logging in.', requireVerification: true, email: user.email });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, role: user.role, department: user.department }, process.env.JWT_SECRET || 'secretkey', { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, profilePhoto: user.profilePhoto } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



// Forgot Password - Send Code
router.post('/forgot-password', async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        console.log(`[AUTH] Forgot password request for: ${email}`);

        const user = await User.findOne({ where: { email } });
        if (!user) {
            console.log(`[AUTH] ❌ User not found for email: ${email}`);
            return res.status(404).json({ message: 'User not found' });
        }

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        await ResetCode.destroy({ where: { email } });
        await ResetCode.create({ email, code });



        // Send actual email
        await sendResetEmail(email, code);

        res.json({ message: 'Reset code sent to email' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
    try {
        const { email, code, newPassword } = req.body;
        const resetEntry = await ResetCode.findOne({ where: { email, code } });
        if (!resetEntry) return res.status(400).json({ message: 'Invalid or expired code' });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await User.update({ password: hashedPassword }, { where: { email } });
        await ResetCode.destroy({ where: { id: resetEntry.id } });

        res.json({ message: 'Password reset successful' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
