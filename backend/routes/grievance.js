const express = require('express');
const router = express.Router();
const Grievance = require('../models/Grievance');
const User = require('../models/User');
const Notification = require('../models/Notification');
const sequelize = require('../config/database');
const { auth, adminOnly } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = './uploads/grievances/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage for grievance attachments
const storage = multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
        cb(null, `grievance-${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

// Submit Grievance
router.post('/', auth, upload.array('attachments', 5), async (req, res) => {
    try {
        const { title, description, category, visibility, subCategory, type } = req.body;

        // Automated Priority Logic
        const HIGH_CATEGORIES = ["Admission", "Examination", "Finance", "Discipline"];
        const HIGH_SUBCATEGORIES = [
            "Ragging", "Harassment", "Result Delay", "Arrear Result", 
            "Exam Schedule Clash", "Attendance Shortage", "Malpractice Issue", 
            "Scholarship Delay", "Refund", "Hall Ticket"
        ];

        let priority = "Normal";
        if (HIGH_CATEGORIES.includes(category) || HIGH_SUBCATEGORIES.includes(subCategory)) {
            priority = "High";
        }

        const attachmentPaths = req.files ? req.files.map(file => `/uploads/grievances/${file.filename}`) : [];

        const newGrievance = await Grievance.create({
            title,
            description,
            category,
            visibility,
            priority,
            subCategory,
            type,
            createdBy: req.user.id,
            attachments: attachmentPaths
        });
        res.status(201).json(newGrievance);
    } catch (err) {
        console.error('Grievance Submission Error:', err);
        res.status(500).json({ error: err.message, message: err.message });
    }
});

// Get all grievances (Admin) or user's grievances (Student)
router.get('/', auth, async (req, res) => {
    try {
        let grievances;
        if (req.user.role === 'admin') {
            const { department } = req.query;
            let whereClause = {};

            // Enforce department restriction if the admin belongs to one
            if (req.user.department) {
                whereClause.category = req.user.department;
            } else if (department) {
                // If super admin (no dept), allow optional filtering
                whereClause.category = department;
            }

            grievances = await Grievance.findAll({
                where: whereClause,
                include: [{ model: User, attributes: ['id', 'name', 'email', 'profilePhoto', 'regNo'] }]
            });
        } else {
            grievances = await Grievance.findAll({
                where: { createdBy: req.user.id },
                include: [{ model: User, attributes: ['id', 'name', 'email', 'profilePhoto', 'regNo'] }]
            });
        }
        res.json(grievances);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get single grievance
router.get('/:id', auth, async (req, res) => {
    try {
        const grievance = await Grievance.findByPk(req.params.id, {
            include: [{ model: User, attributes: ['id', 'name', 'email', 'profilePhoto', 'regNo'] }]
        });

        if (!grievance) return res.status(404).json({ message: 'Grievance not found' });

        // Authorization check
        if (req.user.role !== 'admin' && grievance.createdBy !== req.user.id && grievance.visibility !== 'public') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json(grievance);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get public grievances
router.get('/public', auth, async (req, res) => {
    try {
        const grievances = await Grievance.findAll({
            where: { visibility: 'public' },
            include: [{ model: User, attributes: ['id', 'name'] }]
        });
        res.json(grievances);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update status (Admin Only)
router.patch('/:id/status', auth, adminOnly, async (req, res) => {
    try {
        const { status, solution } = req.body;
        const grievanceInstance = await Grievance.findByPk(req.params.id);

        if (!grievanceInstance) return res.status(404).json({ message: 'Grievance not found' });

        await grievanceInstance.update({
            status: status || grievanceInstance.status,
            solution: solution || grievanceInstance.solution,
            reopenFlag: false
        });

        const grievance = await Grievance.findByPk(req.params.id, {
            include: [{ model: User, attributes: ['id', 'name', 'email', 'profilePhoto', 'regNo'] }]
        });

        // Create notification for student
        await Notification.create({
            recipientId: grievance.createdBy,
            relatedGrievanceId: grievance.id,
            message: `Your grievance "${grievance.title}" has been updated to ${status || grievance.status}.`,
            type: 'status_change'
        });

        res.json(grievance);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Satisfaction Feedback & Reopen
router.patch('/:id/feedback', auth, async (req, res) => {
    try {
        const { satisfaction, reopenFlag } = req.body;
        const grievance = await Grievance.findByPk(req.params.id);

        if (!grievance || grievance.createdBy !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const updates = { satisfaction };
        if (reopenFlag) {
            updates.status = 'Pending';
            updates.reopenFlag = true;
        } else if (satisfaction && satisfaction !== 'None') {
            updates.status = 'Resolved';
            updates.reopenFlag = false;
        }

        await grievance.update(updates);
        res.json(grievance);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Grievance (Student)
router.patch('/:id', auth, async (req, res) => {
    try {
        const { title, description, category, visibility, subCategory } = req.body;
        const grievance = await Grievance.findByPk(req.params.id);

        if (!grievance) return res.status(404).json({ message: 'Grievance not found' });

        // Authorization check: Only creator can edit
        if (grievance.createdBy !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to edit this grievance' });
        }

        // Status check: Only Pending or Approved can be edited
        if (!['Pending', 'Approved'].includes(grievance.status)) {
            return res.status(400).json({ message: 'Grievance cannot be edited in its current status' });
        }

        const updatedCategory = category || grievance.category;
        const updatedSubCategory = subCategory !== undefined ? subCategory : grievance.subCategory;

        // Re-calculate Priority
        const HIGH_CATEGORIES = ["Admission", "Examination", "Finance", "Discipline"];
        const HIGH_SUBCATEGORIES = [
            "Ragging", "Harassment", "Result Delay", "Arrear Result", 
            "Exam Schedule Clash", "Attendance Shortage", "Malpractice Issue", 
            "Scholarship Delay", "Refund", "Hall Ticket"
        ];

        let priority = "Normal";
        if (HIGH_CATEGORIES.includes(updatedCategory) || HIGH_SUBCATEGORIES.includes(updatedSubCategory)) {
            priority = "High";
        }

        await grievance.update({
            title: title || grievance.title,
            description: description || grievance.description,
            category: updatedCategory,
            visibility: visibility || grievance.visibility,
            subCategory: updatedSubCategory,
            priority
        });

        res.json(grievance);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Admin Statistics
router.get('/stats', auth, adminOnly, async (req, res) => {
    try {
        let whereClause = {};
        if (req.user.department) {
            whereClause.category = req.user.department;
        }

        // Count by Status
        const statusStats = await Grievance.findAll({
            where: whereClause,
            attributes: ['status', [sequelize.fn('COUNT', sequelize.col('status')), 'count']],
            group: ['status']
        });

        // Count by Category
        const categoryStats = await Grievance.findAll({
            where: whereClause,
            attributes: ['category', [sequelize.fn('COUNT', sequelize.col('category')), 'count']],
            group: ['category']
        });

        // Daily Submission Trend (last 7 days)
        const dailyTrend = await Grievance.findAll({
            where: whereClause,
            attributes: [
                [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
            order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'DESC']],
            limit: 7
        });

        res.json({
            status: statusStats,
            categories: categoryStats,
            trend: dailyTrend.reverse()
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Vote on public grievance
router.patch('/:id/vote', auth, async (req, res) => {
    try {
        const grievance = await Grievance.findByPk(req.params.id);
        if (!grievance || grievance.visibility !== 'public') {
            return res.status(404).json({ message: 'Grievance not found or not public' });
        }

        let votes = Array.isArray(grievance.votes) ? grievance.votes : [];
        if (votes.includes(req.user.id)) {
            return res.status(400).json({ message: 'Already voted' });
        }

        votes.push(req.user.id);
        await grievance.update({ votes });
        res.json(grievance);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
