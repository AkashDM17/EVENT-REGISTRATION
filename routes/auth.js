const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Register route
router.post('/register', async(req, res) => {
    try {
        const { fullname, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create new user
        const user = new User({
            fullname,
            email,
            password
        });

        await user.save();

        // Create session
        req.session.userId = user._id;

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error registering user', error: error.message });
    }
});

// Login route
router.post('/login', async(req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Create session
        req.session.userId = user._id;

        res.json({ message: 'Logged in successfully', isAdmin: user.isAdmin });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
});

// Logout route
router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: 'Error logging out' });
        }
        res.json({ message: 'Logged out successfully' });
    });
});

// Check authentication status
router.get('/check', async(req, res) => {
    if (!req.session.userId) {
        return res.json({ isAuthenticated: false });
    }

    try {
        const user = await User.findById(req.session.userId).select('-password');
        if (!user) {
            return res.json({ isAuthenticated: false });
        }
        res.json({ isAuthenticated: true, user });
    } catch (error) {
        res.status(500).json({ message: 'Error checking authentication', error: error.message });
    }
});

module.exports = router;