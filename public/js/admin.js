document.addEventListener('DOMContentLoaded', async() => {
    // Check if user is admin
    try {
        const response = await fetch('/api/auth/check');
        const data = await response.json();
        if (!data.isAuthenticated || !data.user.isAdmin) {
            window.location.href = '/dashboard.html';
            return;
        }
    } catch (error) {
        showNotification('Error checking authentication status');
        return;
    }

    // Load initial data
    loadEvents();
    loadUsers();

    // Setup event listeners
    setupEventListeners();
});

function setupEventListeners() {
    // Search and filter events
    document.getElementById('eventSearch').addEventListener('input', debounce(loadEvents, 300));
    document.getElementById('categoryFilter').addEventListener('change', loadEvents);
    document.getElementById('statusFilter').addEventListener('change', loadEvents);

    // Search and filter users
    document.getElementById('userSearch').addEventListener('input', debounce(loadUsers, 300));
    document.getElementById('userRoleFilter').addEventListener('change', loadUsers);

    // Create event form
    document.getElementById('createEventForm').addEventListener('submit', handleCreateEvent);

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
}

async function loadEvents() {
    try {
        const searchTerm = document.getElementById('eventSearch').value;
        const category = document.getElementById('categoryFilter').value;
        const status = document.getElementById('statusFilter').value;

        const queryParams = new URLSearchParams({
            search: searchTerm,
            category: category,
            status: status
        });

        const events = await fetch(`/api/events/admin?${queryParams}`).then(res => res.json());
        const container = document.getElementById('eventsList');
        container.innerHTML = '';

        if (events.length === 0) {
            container.innerHTML = '<p class="no-items">No events found</p>';
            return;
        }

        events.forEach(event => {
            container.appendChild(createEventCard(event));
        });
    } catch (error) {
        showNotification('Error loading events: ' + error.message);
    }
}

async function loadUsers() {
    try {
        const searchTerm = document.getElementById('userSearch').value;
        const role = document.getElementById('userRoleFilter').value;

        const queryParams = new URLSearchParams({
            search: searchTerm,
            role: role
        });

        const users = await fetch(`/api/users/admin?${queryParams}`).then(res => res.json());
        const container = document.getElementById('usersList');
        container.innerHTML = '';

        if (users.length === 0) {
            container.innerHTML = '<p class="no-items">No users found</p>';
            return;
        }

        users.forEach(user => {
            container.appendChild(createUserCard(user));
        });
    } catch (error) {
        showNotification('Error loading users: ' + error.message);
    }
}

function createEventCard(event) {
    const card = document.createElement('div');
    card.className = 'admin-card';

    const date = new Date(event.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    card.innerHTML = `
        <div class="card-header">
            <h3>${event.title}</h3>
            <div class="card-actions">
                <button class="btn btn-small" onclick="editEvent('${event._id}')">Edit</button>
                <button class="btn btn-small btn-danger" onclick="deleteEvent('${event._id}')">Delete</button>
            </div>
        </div>
        <p><strong>Category:</strong> ${event.category}</p>
        <p><strong>Date:</strong> ${date}</p>
        <p><strong>Location:</strong> ${event.location}</p>
        <p><strong>Price:</strong> $${event.price}</p>
        <p><strong>Capacity:</strong> ${event.registeredUsers.length}/${event.capacity}</p>
        <p><strong>Status:</strong> ${getEventStatus(event)}</p>
    `;

    return card;
}

function createUserCard(user) {
    const card = document.createElement('div');
    card.className = 'admin-card';

    const joinDate = new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    card.innerHTML = `
        <div class="card-header">
            <h3>${user.fullname}</h3>
            <div class="card-actions">
                <button class="btn btn-small" onclick="editUser('${user._id}')">Edit</button>
                <button class="btn btn-small btn-danger" onclick="deleteUser('${user._id}')">Delete</button>
            </div>
        </div>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Role:</strong> ${user.isAdmin ? 'Admin' : 'User'}</p>
        <p><strong>Joined:</strong> ${joinDate}</p>
        <p><strong>Registered Events:</strong> ${user.registeredEvents.length}</p>
    `;

    return card;
}

async function handleCreateEvent(e) {
    e.preventDefault();
    try {
        const formData = {
            title: document.getElementById('eventTitle').value,
            description: document.getElementById('eventDescription').value,
            category: document.getElementById('eventCategory').value,
            date: document.getElementById('eventDate').value,
            location: document.getElementById('eventLocation').value,
            price: parseFloat(document.getElementById('eventPrice').value),
            capacity: parseInt(document.getElementById('eventCapacity').value)
        };

        await fetch('/api/events', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        showNotification('Event created successfully');
        closeCreateEventModal();
        loadEvents();
    } catch (error) {
        showNotification('Error creating event: ' + error.message);
    }
}

async function editEvent(eventId) {
    // Implementation for editing event
    // This would typically open a modal with the event details pre-filled
}

async function deleteEvent(eventId) {
    if (confirm('Are you sure you want to delete this event?')) {
        try {
            await fetch(`/api/events/${eventId}`, {
                method: 'DELETE'
            });
            showNotification('Event deleted successfully');
            loadEvents();
        } catch (error) {
            showNotification('Error deleting event: ' + error.message);
        }
    }
}

async function editUser(userId) {
    // Implementation for editing user
    // This would typically open a modal with the user details pre-filled
}

async function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        try {
            await fetch(`/api/users/${userId}`, {
                method: 'DELETE'
            });
            showNotification('User deleted successfully');
            loadUsers();
        } catch (error) {
            showNotification('Error deleting user: ' + error.message);
        }
    }
}

function getEventStatus(event) {
    const now = new Date();
    const eventDate = new Date(event.date);

    if (eventDate > now) return 'Upcoming';
    if (eventDate.toDateString() === now.toDateString()) return 'Ongoing';
    return 'Past';
}

function showCreateEventModal() {
    const modal = document.getElementById('createEventModal');
    modal.style.display = 'block';
}

function closeCreateEventModal() {
    const modal = document.getElementById('createEventModal');
    modal.style.display = 'none';
    document.getElementById('createEventForm').reset();
}

function showNotification(message) {
    const modal = document.getElementById('notificationModal');
    const modalMessage = document.getElementById('modalMessage');
    modalMessage.textContent = message;
    modal.style.display = 'block';

    setTimeout(() => {
        modal.style.display = 'none';
    }, 3000);
}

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