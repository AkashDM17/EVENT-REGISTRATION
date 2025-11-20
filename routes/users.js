const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Middleware to check if user is admin
const isAdmin = async(req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ message: 'Please login to continue' });
    }

    try {
        const user = await User.findById(req.session.userId);
        if (!user || !user.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }
        next();
    } catch (error) {
        res.status(500).json({ message: 'Error checking admin status', error: error.message });
    }
};

// Get all users (admin only)
router.get('/admin', isAdmin, async(req, res) => {
    try {
        const users = await User.searchUsers(req.query);
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
});

// Get user profile
router.get('/profile', async(req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ message: 'Please login to continue' });
    }

    try {
        const user = await User.findById(req.session.userId)
            .select('-password')
            .populate('registeredEvents');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile', error: error.message });
    }
});

// Update user profile
router.put('/profile', async(req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ message: 'Please login to continue' });
    }

    try {
        const { fullname, email, currentPassword, newPassword, profilePicture } = req.body;
        const user = await User.findById(req.session.userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update basic info
        if (fullname) user.fullname = fullname;
        if (email) user.email = email;
        if (profilePicture) user.profilePicture = profilePicture;

        // Update password if provided
        if (currentPassword && newPassword) {
            const isMatch = await user.comparePassword(currentPassword);
            if (!isMatch) {
                return res.status(400).json({ message: 'Current password is incorrect' });
            }
            user.password = newPassword;
        }

        await user.save();
        res.json({ message: 'Profile updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
});

// Update user (admin only)
router.put('/:id', isAdmin, async(req, res) => {
    try {
        const { fullname, email, isAdmin, password } = req.body;
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (fullname) user.fullname = fullname;
        if (email) user.email = email;
        if (typeof isAdmin !== 'undefined') user.isAdmin = isAdmin;
        if (password) user.password = password;

        await user.save();
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating user', error: error.message });
    }
});

// Delete user (admin only)
router.delete('/:id', isAdmin, async(req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Prevent deleting the last admin
        if (user.isAdmin) {
            const adminCount = await User.countDocuments({ isAdmin: true });
            if (adminCount <= 1) {
                return res.status(400).json({ message: 'Cannot delete the last admin user' });
            }
        }

        await user.remove();
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user', error: error.message });
    }
});

module.exports = router;