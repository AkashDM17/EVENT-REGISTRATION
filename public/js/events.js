// Load events when the page loads
document.addEventListener('DOMContentLoaded', () => {
    loadEvents();
    checkAuthStatus();
    setupFilters();
});

let allEvents = []; // Store all events for filtering

// Load all events from the API
async function loadEvents() {
    try {
        const eventGrid = document.querySelector('.event-grid');
        eventGrid.innerHTML = '<div class="loading">Loading events...</div>';

        const response = await fetch('/api/events');
        if (!response.ok) {
            throw new Error('Failed to load events');
        }

        const events = await response.json();
        allEvents = events; // Store all events
        displayEvents(events);
    } catch (error) {
        showMessage('Error loading events. Please try again later.', 'error');
    }
}

// Display filtered events
function displayEvents(events) {
    const eventGrid = document.querySelector('.event-grid');
    eventGrid.innerHTML = ''; // Clear existing events

    if (events.length === 0) {
        eventGrid.innerHTML = '<div class="no-events">No events found matching your criteria.</div>';
        return;
    }

    events.forEach(event => {
        const eventCard = createEventCard(event);
        eventGrid.appendChild(eventCard);
    });
}

// Setup filter event listeners
function setupFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const searchFilter = document.getElementById('search-filter');

    // Add event listeners
    categoryFilter.addEventListener('change', filterEvents);
    searchFilter.addEventListener('input', debounce(filterEvents, 300));
}

// Filter events based on current filter values
function filterEvents() {
    const categoryFilter = document.getElementById('category-filter');
    const searchFilter = document.getElementById('search-filter');

    const selectedCategory = categoryFilter.value.toLowerCase();
    const searchTerm = searchFilter.value.toLowerCase();

    const filteredEvents = allEvents.filter(event => {
        const matchesCategory = !selectedCategory || event.category.toLowerCase() === selectedCategory;
        const matchesSearch = !searchTerm ||
            event.title.toLowerCase().includes(searchTerm) ||
            event.description.toLowerCase().includes(searchTerm) ||
            event.location.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    displayEvents(filteredEvents);
}

// Debounce function to limit how often filterEvents is called
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Create an event card element
function createEventCard(event) {
    const card = document.createElement('div');
    card.className = 'event-card';

    const date = new Date(event.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const availableSpots = event.capacity - (event.registeredUsers ? event.registeredUsers.length : 0);
    const isFullyBooked = availableSpots <= 0;

    // Get category badge color
    const categoryClass = event.category.toLowerCase();

    card.innerHTML = `
        <div class="category-badge ${categoryClass}">
            ${event.category.charAt(0).toUpperCase() + event.category.slice(1)}
        </div>
        <h3>${event.title}</h3>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Location:</strong> ${event.location}</p>
        <p><strong>Price:</strong> $${event.price}</p>
        <p style="margin: 10px 0;">${event.description}</p>
        <p class="spots ${isFullyBooked ? 'full' : ''}">
            <strong>Available Spots:</strong> ${availableSpots}
        </p>
        <button class="btn btn-primary register-btn" ${isFullyBooked ? 'disabled' : ''} data-event-id="${event._id}">
            ${isFullyBooked ? 'Fully Booked' : 'Register Now'}
        </button>
    `;

    // Add event listener to register button
    const registerBtn = card.querySelector('.register-btn');
    if (!isFullyBooked) {
        registerBtn.addEventListener('click', async(e) => {
            e.target.disabled = true;
            e.target.textContent = 'Registering...';
            await registerForEvent(event._id);
            e.target.disabled = false;
            e.target.textContent = 'Register Now';
        });
    }

    return card;
}

// Register for an event
async function registerForEvent(eventId) {
    try {
        const response = await fetch(`/api/events/${eventId}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include' // Important for sending cookies
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('Successfully registered for event!', 'success');
            setTimeout(() => {
                loadEvents(); // Reload events to update availability
            }, 1000);
        } else {
            if (response.status === 401) {
                showMessage('Please log in to register for events', 'error');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                showMessage(data.message || 'Error registering for event', 'error');
            }
        }
    } catch (error) {
        showMessage('Error registering for event. Please try again.', 'error');
    }
}

// Check authentication status and update UI
async function checkAuthStatus() {
    try {
        const response = await fetch('/api/auth/check', {
            credentials: 'include' // Important for sending cookies
        });
        const data = await response.json();

        const navLinks = document.querySelector('.nav-links');
        if (data.isAuthenticated) {
            // Update navigation for logged-in users
            navLinks.innerHTML = `
                <li><a href="index.html">Home</a></li>
                <li><a href="events.html">Events</a></li>
                <li><a href="dashboard.html">Dashboard</a></li>
                <li><a href="#" id="logout-btn">Logout</a></li>
            `;

            // Add logout functionality
            document.getElementById('logout-btn').addEventListener('click', logout);
        }
    } catch (error) {
        console.error('Error checking auth status:', error);
    }
}

// Logout function
async function logout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include' // Important for sending cookies
        });

        if (response.ok) {
            showMessage('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    } catch (error) {
        showMessage('Error logging out. Please try again.', 'error');
    }
}

// Show message function
function showMessage(message, type) {
    const messageDiv = document.getElementById('message') || createMessageDiv();
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;
    setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = 'message';
    }, 5000);
}

// Create message div if it doesn't exist
function createMessageDiv() {
    const messageDiv = document.createElement('div');
    messageDiv.id = 'message';
    messageDiv.className = 'message';
    const container = document.querySelector('.container');
    container.insertBefore(messageDiv, container.firstChild);
    return messageDiv;
}