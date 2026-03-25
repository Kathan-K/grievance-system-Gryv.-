const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
const grievanceRoutes = require('./routes/grievance');
const notificationRoutes = require('./routes/notification');

app.use('/api/auth', authRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/notifications', notificationRoutes);

// Root Route
// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// Database Connection
const sequelize = require('./config/database');
const User = require('./models/User');
const Grievance = require('./models/Grievance');
const ResetCode = require('./models/ResetCode');
const RegisterOtp = require('./models/RegisterOtp');
const Notification = require('./models/Notification');

// Set up associations
Grievance.belongsTo(User, { foreignKey: 'createdBy' });
User.hasMany(Grievance, { foreignKey: 'createdBy' });

// Notification associations
Notification.belongsTo(User, { foreignKey: 'recipientId' });
User.hasMany(Notification, { foreignKey: 'recipientId' });
Notification.belongsTo(Grievance, { foreignKey: 'relatedGrievanceId' });
Grievance.hasMany(Notification, { foreignKey: 'relatedGrievanceId' });

sequelize.sync()
    .then(() => console.log('MySQL Database Synchronized'))
    .catch(err => console.error('MySQL connection error:', err));



app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Access your application at: http://localhost:${PORT}`);
});

