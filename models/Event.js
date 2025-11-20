const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        index: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: ['technology', 'business', 'music', 'sports', 'education'],
        index: true
    },
    date: {
        type: Date,
        required: true,
        index: true
    },
    location: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    capacity: {
        type: Number,
        required: true
    },
    registeredUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    createdBy: {
        type: mongoose.Types.ObjectId,
        ref: 'User',
        required: true
    }
});

// Virtual for checking if event is full
eventSchema.virtual('isFull').get(function() {
    return this.registeredUsers.length >= this.capacity;
});

// Virtual for available spots
eventSchema.virtual('availableSpots').get(function() {
    return this.capacity - this.registeredUsers.length;
});

// Static method for searching events
eventSchema.statics.searchEvents = async function(query) {
    const { search, category, status } = query;
    const now = new Date();

    let dateFilter = {};
    if (status === 'upcoming') {
        dateFilter = { date: { $gt: now } };
    } else if (status === 'ongoing') {
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);
        dateFilter = {
            date: {
                $gte: now,
                $lte: endOfDay
            }
        };
    } else if (status === 'past') {
        dateFilter = { date: { $lt: now } };
    }

    const searchFilter = search ? {
        $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { location: { $regex: search, $options: 'i' } }
        ]
    } : {};

    const categoryFilter = category ? { category } : {};

    return this.find({
        ...searchFilter,
        ...categoryFilter,
        ...dateFilter
    }).sort({ date: 1 });
};

// Middleware to check capacity before saving
eventSchema.pre('save', function(next) {
    if (this.registeredUsers.length > this.capacity) {
        next(new Error('Event capacity exceeded'));
    }
    next();
});

module.exports = mongoose.model('Event', eventSchema);