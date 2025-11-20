document.addEventListener('DOMContentLoaded', async() => {
    // Check if user is logged in
    try {
        const response = await fetch('/api/auth/check');
        const data = await response.json();
        if (!data.isAuthenticated) {
            window.location.href = '/login.html';
            return;
        }
        document.getElementById('userName').textContent = data.user.fullname;
        console.log('User authenticated:', data.user.fullname);
    } catch (error) {
        console.error('Authentication check failed:', error);
        showNotification('Error checking authentication status');
        return;
    }

    // Load user's registered events
    await loadRegisteredEvents();
    // Load upcoming events
    await loadUpcomingEvents();

    // Setup logout button
    document.getElementById('logoutBtn').addEventListener('click', async(e) => {
        e.preventDefault();
        try {
            await API.logout();
            window.location.href = '/';
        } catch (error) {
            showNotification('Error logging out: ' + error.message);
        }
    });
});

async function loadRegisteredEvents() {
    try {
        console.log('Fetching registered events...');
        const response = await fetch('/api/events/registered', {
            credentials: 'include',
            headers: {
                'Accept': 'application/json'
            }
        });

        console.log('Response status:', response.status);
        const contentType = response.headers.get('content-type');
        console.log('Content-Type:', contentType);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Server response:', errorData);
            throw new Error(errorData.message || 'Failed to fetch registered events');
        }

        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Invalid response format from server');
        }

        const events = await response.json();
        console.log('Received registered events:', events);

        const container = document.getElementById('registeredEvents');
        container.innerHTML = '';

        if (!Array.isArray(events)) {
            console.error('Expected array of events, got:', typeof events);
            throw new Error('Invalid data format received from server');
        }

        if (events.length === 0) {
            console.log('No registered events found');
            container.innerHTML = '<p class="no-events">You haven\'t registered for any events yet.</p>';
            return;
        }

        events.forEach(event => {
            if (!event._id) {
                console.warn('Event missing _id:', event);
                return;
            }
            console.log('Creating card for event:', event.title);
            container.appendChild(createEventCard(event, true));
        });
    } catch (error) {
        console.error('Error loading registered events:', error);
        const container = document.getElementById('registeredEvents');
        container.innerHTML = `<p class="error-message">Error loading registered events: ${error.message}</p>`;
        showNotification('Error loading registered events: ' + error.message);
    }
}

async function loadUpcomingEvents() {
    try {
        console.log('Fetching upcoming events...');
        const events = await API.getAllEvents();
        console.log('Received upcoming events:', events.length);

        const container = document.getElementById('upcomingEvents');
        container.innerHTML = '';

        if (events.length === 0) {
            console.log('No upcoming events found');
            container.innerHTML = '<p class="no-events">No upcoming events available.</p>';
            return;
        }

        const now = new Date();
        const upcomingEvents = events.filter(event => new Date(event.date) > now);
        console.log('Filtered upcoming events:', upcomingEvents.length);

        upcomingEvents.forEach(event => {
            console.log('Creating card for upcoming event:', event.title);
            container.appendChild(createEventCard(event, false));
        });
    } catch (error) {
        console.error('Error loading upcoming events:', error);
        showNotification('Error loading upcoming events: ' + error.message);
    }
}

function createEventCard(event, isRegistered) {
    const card = document.createElement('div');
    card.className = 'event-card';

    const date = new Date(event.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    card.innerHTML = `
        <h3>${event.title}</h3>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Location:</strong> ${event.location}</p>
        <p><strong>Price:</strong> $${event.price}</p>
        <p style="margin: 10px 0;">${event.description}</p>
        ${isRegistered ? 
            `<button class="btn btn-danger" onclick="cancelRegistration('${event._id}')">Cancel Registration</button>` :
            `<button class="btn btn-primary" onclick="registerForEvent('${event._id}')">Register Now</button>`
        }
    `;

    return card;
}

async function registerForEvent(eventId) {
    try {
        console.log('Attempting to register for event:', eventId);
        const result = await API.registerForEvent(eventId);
        console.log('Registration successful:', result);
        
        showNotification('Successfully registered for event!');
        
        // Reload both event lists to reflect changes
        await loadRegisteredEvents();
        await loadUpcomingEvents();
    } catch (error) {
        console.error('Registration failed:', error);
        showNotification('Error registering for event: ' + error.message);
    }
}

async function cancelRegistration(eventId) {
    try {
        console.log('Attempting to cancel registration for event:', eventId);
        const result = await API.cancelRegistration(eventId);
        console.log('Cancellation successful:', result);
        
        showNotification('Successfully cancelled registration!');
        
        // Reload both event lists to reflect changes
        await loadRegisteredEvents();
        await loadUpcomingEvents();
    } catch (error) {
        console.error('Cancellation failed:', error);
        showNotification('Error cancelling registration: ' + error.message);
    }
}

function showNotification(message) {
    const modal = document.getElementById('notificationModal');
    const modalMessage = document.getElementById('modalMessage');
    const closeBtn = document.querySelector('.close');

    modalMessage.textContent = message;
    modal.style.display = 'block';

    closeBtn.onclick = () => {
        modal.style.display = 'none';
    }

    window.onclick = (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    }

    setTimeout(() => {
        modal.style.display = 'none';
    }, 3000);
}