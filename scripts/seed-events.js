const mongoose = require('mongoose');
const Event = require('../models/Event');
require('dotenv').config();

// Create a dummy admin user ID
const dummyAdminId = new mongoose.Types.ObjectId();

const sampleEvents = [
    // Technology Events
    {
        title: 'Tech Conference 2024',
        description: 'Join us for the biggest tech conference of the year! Learn about the latest technologies in AI, Web Development, and Cloud Computing. Network with industry experts and attend hands-on workshops.',
        category: 'technology',
        date: new Date('2024-03-15'),
        location: 'Convention Center, New York',
        price: 199,
        capacity: 500,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Web3 and Blockchain Summit',
        description: 'Explore the future of Web3, Blockchain, and Cryptocurrency. Learn about DeFi, NFTs, and emerging blockchain technologies from industry leaders.',
        category: 'technology',
        date: new Date('2024-05-10'),
        location: 'Tech Campus, Silicon Valley',
        price: 299,
        capacity: 300,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'AI and Machine Learning Workshop',
        description: 'Hands-on workshop covering the fundamentals of AI and Machine Learning. Build real projects using Python, TensorFlow, and PyTorch.',
        category: 'technology',
        date: new Date('2024-05-25'),
        location: 'Tech Institute, Boston',
        price: 249,
        capacity: 80,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Cybersecurity Conference',
        description: 'Learn about the latest cybersecurity threats and defense strategies. Includes live hacking demonstrations and security workshops.',
        category: 'technology',
        date: new Date('2024-06-15'),
        location: 'Security Center, Washington DC',
        price: 279,
        capacity: 200,
        createdBy: dummyAdminId,
        registeredUsers: []
    },

    // Music Events
    {
        title: 'Summer Music Festival',
        description: 'A day filled with amazing music and performances! Experience live music from top artists across multiple genres including Rock, Pop, Jazz, and Electronic music.',
        category: 'music',
        date: new Date('2024-06-20'),
        location: 'Central Park, New York',
        price: 89,
        capacity: 1000,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Jazz Night Under Stars',
        description: 'An enchanting evening of jazz music under the stars. Featuring renowned jazz artists and a special dinner menu. Perfect for music lovers and romantic evenings.',
        category: 'music',
        date: new Date('2024-07-01'),
        location: 'Rooftop Garden, Manhattan',
        price: 120,
        capacity: 150,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Classical Symphony Night',
        description: 'Experience the magic of classical music with our symphony orchestra performing masterpieces from Mozart, Beethoven, and Tchaikovsky.',
        category: 'music',
        date: new Date('2024-07-15'),
        location: 'Symphony Hall, Boston',
        price: 150,
        capacity: 400,
        createdBy: dummyAdminId,
        registeredUsers: []
    },

    // Business Events
    {
        title: 'Digital Marketing Workshop',
        description: 'Master the latest digital marketing strategies. Topics include SEO, Social Media Marketing, Content Marketing, and Email Campaigns. Perfect for beginners and intermediates.',
        category: 'business',
        date: new Date('2024-04-05'),
        location: 'Business Center, Manhattan',
        price: 149,
        capacity: 100,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Startup Networking Event',
        description: 'Connect with fellow entrepreneurs, investors, and industry experts. Perfect opportunity for networking, finding co-founders, or securing investments.',
        category: 'business',
        date: new Date('2024-04-15'),
        location: 'Innovation Hub, Brooklyn',
        price: 50,
        capacity: 200,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Leadership Summit 2024',
        description: 'Join top business leaders and learn about effective leadership strategies, team management, and organizational growth.',
        category: 'business',
        date: new Date('2024-08-10'),
        location: 'Executive Center, Chicago',
        price: 399,
        capacity: 150,
        createdBy: dummyAdminId,
        registeredUsers: []
    },

    // Sports Events
    {
        title: 'Marathon 2024',
        description: 'Annual city marathon event. Includes both competitive and fun run categories. Beautiful route through scenic city landmarks.',
        category: 'sports',
        date: new Date('2024-09-20'),
        location: 'City Center, Boston',
        price: 75,
        capacity: 2000,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Basketball Tournament',
        description: 'Annual basketball tournament featuring local teams. Great atmosphere, food vendors, and entertainment between games.',
        category: 'sports',
        date: new Date('2024-07-25'),
        location: 'Sports Arena, Los Angeles',
        price: 30,
        capacity: 1000,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Yoga and Wellness Retreat',
        description: 'Three-day wellness retreat featuring yoga sessions, meditation, healthy cooking classes, and wellness workshops.',
        category: 'sports',
        date: new Date('2024-08-05'),
        location: 'Wellness Center, San Diego',
        price: 299,
        capacity: 50,
        createdBy: dummyAdminId,
        registeredUsers: []
    },

    // Educational Events
    {
        title: 'Creative Writing Workshop',
        description: 'Develop your writing skills with guidance from published authors. Includes writing exercises, feedback sessions, and publishing insights.',
        category: 'education',
        date: new Date('2024-06-10'),
        location: 'Writers Center, Seattle',
        price: 129,
        capacity: 30,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Photography Masterclass',
        description: 'Learn professional photography techniques, from camera basics to advanced composition. Includes practical sessions and photo walks.',
        category: 'education',
        date: new Date('2024-07-08'),
        location: 'Art Institute, San Francisco',
        price: 199,
        capacity: 25,
        createdBy: dummyAdminId,
        registeredUsers: []
    },
    {
        title: 'Language Learning Festival',
        description: 'Multi-language learning event featuring workshops in Spanish, French, Japanese, and Mandarin. Cultural activities and language exchange sessions included.',
        category: 'education',
        date: new Date('2024-08-20'),
        location: 'International Center, Miami',
        price: 85,
        capacity: 300,
        createdBy: dummyAdminId,
        registeredUsers: []
    }
];

async function seedEvents() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/event_registration');
        console.log('Connected to MongoDB');

        // Clear existing events
        await Event.deleteMany({});
        console.log('Cleared existing events');

        // Insert sample events
        await Event.insertMany(sampleEvents);
        console.log('Sample events inserted successfully');

        // Disconnect from MongoDB
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    } catch (error) {
        console.error('Error seeding events:', error);
        process.exit(1);
    }
}

seedEvents();