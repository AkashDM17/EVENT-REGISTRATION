// API utility functions
const API = {
    // Event related functions
    getAllEvents: async function() {
        const response = await fetch('/api/events', {
            credentials: 'include'
        });
        if (!response.ok) {
            throw new Error('Failed to fetch events');
        }
        return response.json();
    },

    getEvent: async function(eventId) {
        const response = await fetch(`/api/events/${eventId}`, {
            credentials: 'include'
        });
        if (!response.ok) {
            throw new Error('Failed to fetch event');
        }
        return response.json();
    },

    registerForEvent: async function(eventId) {
        const response = await fetch(`/api/events/${eventId}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to register for event');
        }
        return response.json();
    },

    cancelRegistration: async function(eventId) {
        const response = await fetch(`/api/events/${eventId}/cancel`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to cancel registration');
        }
        return response.json();
    },

    // User related functions
    login: async function(email, password) {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password }),
            credentials: 'include'
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Login failed');
        }
        return response.json();
    },

    register: async function(userData) {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData),
            credentials: 'include'
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Registration failed');
        }
        return response.json();
    },

    logout: async function() {
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Logout failed');
        }
        return response.json();
    },

    // Profile related functions
    getProfile: async function() {
        const response = await fetch('/api/users/profile', {
            credentials: 'include'
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to fetch profile');
        }
        return response.json();
    },

    updateProfile: async function(profileData) {
        const response = await fetch('/api/users/profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileData),
            credentials: 'include'
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to update profile');
        }
        return response.json();
    }
};