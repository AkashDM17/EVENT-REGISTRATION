const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const User = require('../models/User');

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ message: 'Please login to continue' });
    }
    next();
};

// Get all events
router.get('/', async(req, res) => {
    try {
        const events = await Event.find().sort({ date: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching events', error: error.message });
    }
});

// Get user's registered events
router.get('/registered', isAuthenticated, async(req, res) => {
    try {
        console.log('Fetching registered events for user:', req.session.userId);

        const user = await User.findById(req.session.userId)
            .populate({
                path: 'registeredEvents',
                select: 'title description date location price capacity registeredUsers category _id',
                options: { sort: { date: 1 } }
            });

        if (!user) {
            console.log('User not found when fetching registered events');
            return res.status(404).json({ message: 'User not found' });
        }

        // Transform dates to ISO string for consistent handling
        const events = user.registeredEvents.map(event => ({
            ...event.toObject(),
            date: event.date.toISOString(),
            isRegistered: true
        }));

        console.log('Found registered events:', events.length);
        res.json(events);
    } catch (error) {
        console.error('Error fetching registered events:', error);
        res.status(500).json({ message: 'Error fetching registered events', error: error.message });
    }
});

// Get single event
router.get('/:id', async(req, res) => {
    try {
        const event = await Event.findById(req.params.id).populate('registeredUsers', 'fullname email');
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        res.json(event);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching event', error: error.message });
    }
});

// Create new event (could be restricted to admin in production)
router.post('/', isAuthenticated, async(req, res) => {
    try {
        const event = new Event(req.body);
        await event.save();
        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ message: 'Error creating event', error: error.message });
    }
});

// Register for an event
router.post('/:id/register', isAuthenticated, async(req, res) => {
    try {
        console.log('Registration attempt - Event ID:', req.params.id, 'User ID:', req.session.userId);

        const event = await Event.findById(req.params.id);
        if (!event) {
            console.log('Event not found:', req.params.id);
            return res.status(404).json({ message: 'Event not found' });
        }
        console.log('Found event:', event.title);

        // Check if event is full
        if (event.isFull) {
            console.log('Event is full:', event.title);
            return res.status(400).json({ message: 'Event is full' });
        }

        // Check if user is already registered
        const isAlreadyRegistered = event.registeredUsers.some(userId =>
            userId.toString() === req.session.userId.toString()
        );

        if (isAlreadyRegistered) {
            console.log('User already registered for event:', event.title);
            return res.status(400).json({ message: 'Already registered for this event' });
        }

        // Add user to event and event to user
        event.registeredUsers.push(req.session.userId);
        await event.save();
        console.log('Added user to event. New registeredUsers count:', event.registeredUsers.length);

        const user = await User.findById(req.session.userId);
        if (!user) {
            console.log('User not found:', req.session.userId);
            return res.status(404).json({ message: 'User not found' });
        }

        user.registeredEvents.push(event._id);
        await user.save();
        console.log('Added event to user. New registeredEvents count:', user.registeredEvents.length);

        res.json({
            message: 'Successfully registered for event',
            eventId: event._id,
            userId: user._id,
            registeredUsers: event.registeredUsers.length,
            userEvents: user.registeredEvents.length
        });
    } catch (error) {
        console.error('Error in event registration:', error);
        res.status(500).json({ message: 'Error registering for event', error: error.message });
    }
});

// Cancel registration
router.post('/:id/cancel', isAuthenticated, async(req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Remove user from event and event from user
        event.registeredUsers = event.registeredUsers.filter(
            userId => userId.toString() !== req.session.userId
        );
        await event.save();

        const user = await User.findById(req.session.userId);
        user.registeredEvents = user.registeredEvents.filter(
            eventId => eventId.toString() !== req.params.id
        );
        await user.save();

        res.json({ message: 'Successfully cancelled registration' });
    } catch (error) {
        res.status(500).json({ message: 'Error cancelling registration', error: error.message });
    }
});

module.exports = router;