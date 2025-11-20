const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
require('dotenv').config();

async function checkDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event_registration');
        console.log('Connected to MongoDB');

        // Check users
        const users = await User.find().populate('registeredEvents');
        console.log('\nUsers in database:', users.length);
        users.forEach(user => {
            console.log(`\nUser: ${user.fullname} (${user.email})`);
            console.log('Registered Events:', user.registeredEvents.length);
            user.registeredEvents.forEach(event => {
                console.log(`- ${event.title} (${event.date})`);
            });
        });

        // Check events
        const events = await Event.find().populate('registeredUsers');
        console.log('\nEvents in database:', events.length);
        events.forEach(event => {
            console.log(`\nEvent: ${event.title}`);
            console.log('Registered Users:', event.registeredUsers.length);
            event.registeredUsers.forEach(user => {
                console.log(`- ${user.fullname} (${user.email})`);
            });
        });

        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkDatabase();