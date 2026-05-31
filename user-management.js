let allUsers = [];

const rankEmojis = {
    'Chief': '⭐⭐⭐',
    'Deputy Chief': '⭐⭐',
    'Captain': '⭐',
    'Lieutenant': '🎖️',
    'Master Sergeant': '🎖️',
    'Staff Sergeant': '🎖️',
    'Sergeant': '🎖️',
    'Senior Corporal': '👮',
    'Corporal': '👮',
    'Senior Patrolman': '👮',
    'Patrolman': '👮',
    'Probationary Officer': '🆕'
};

document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    updateUserInfo();
    
    const user = getCurrentUser();
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!user || !highCommandRanks.includes(user.rank)) {
        showNotification('You do not have permission to manage users', 'error');
        setTimeout(() => window.location.href = 'dashboard.html', 2000);
        return;
    }
    
    await loadAllUsers();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('createUserBtn').addEventListener('click', () => openModal('createUserModal'));
    
    document.getElementById('createUserForm').addEventListener('submit', handleCreateUser);
    document.getElementById('editUserForm').addEventListener('submit', handleEditUser);
    
    document.getElementById('searchUsers').addEventListener('input', function(e) {
        filterUsers(e.target.value);
    });
    
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });
}

async function loadAllUsers() {
    try {
        const response = await apiCall('/users');
        allUsers = response || [];
        renderUsersList(allUsers);
    } catch (error) {
        console.error('Error loading users:', error);
        showNotification('Error loading users', 'error');
        document.getElementById('usersList').innerHTML = 
            '<div class="empty-state">Error loading users. Please refresh the page.</div>';
    }
}

function renderUsersList(users) {
    const container = document.getElementById('usersList');
    
    if (!users || users.length === 0) {
        container.innerHTML = '<div class="empty-state">No users found</div>';
        return;
    }
    
    container.innerHTML = users.map(user => `
        <div class="user-card" data-user-id="${user.id}">
            <div class="user-card-header">
                <h4>${user.name}</h4>
                ${user.isActive 
                    ? '<span class="status-online">● Online</span>' 
                    : '<span class="status-offline">● Offline</span>'}
            </div>
            <div class="user-card-info">
                <span><strong>Badge:</strong> ${user.badge}</span>
                <span><strong>Rank:</strong> ${rankEmojis[user.rank] || '👮'} ${user.rank}</span>
                <span><strong>Username:</strong> ${user.username}</span>
                <span><strong>Email:</strong> ${user.email || 'N/A'}</span>
            </div>
            <div class="user-card-actions">
                <button class="btn" style="background: var(--secondary-blue);" onclick="openEditUserModal(${user.id})">Edit</button>
                ${user.id !== 1 ? `<button class="btn btn-delete" onclick="openDeleteUserModal(${user.id})">Remove</button>` : ''}
            </div>
        </div>
    `).join('');
}

function filterUsers(searchTerm) {
    searchTerm = searchTerm.toLowerCase();
    const cards = document.querySelectorAll('.user-card');
    
    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

async function handleCreateUser(e) {
    e.preventDefault();
    
    const btn = document.getElementById('createUserSubmit');
    btn.disabled = true;
    btn.innerHTML = '<span class="loading-spinner"></span> Creating...';
    
    const username = document.getElementById('newUsername').value.trim();
    const password = document.getElementById('newPassword').value;
    const badge = document.getElementById('newBadge').value.trim();
    const name = document.getElementById('newName').value.trim();
    const rank = document.getElementById('newRank').value;
    
    if (!username || !password || !badge || !name || !rank) {
        showNotification('All fields are required', 'error');
        resetCreateButton();
        return;
    }
    
    try {
        const response = await apiCall('/users', 'POST', {
            username,
            password,
            badge,
            name,
            rank,
            email: `${username}@tppd.local`
        });
        
        if (response && response.success) {
            showNotification(`User ${username} created successfully!`, 'success');
            closeModal('createUserModal');
            document.getElementById('createUserForm').reset();
            await loadAllUsers();
        } else {
            showNotification(response.error || 'Failed to create user', 'error');
        }
    } catch (error) {
        console.error('Error creating user:', error);
        showNotification('Error creating user', 'error');
    }
    
    resetCreateButton();
}

function resetCreateButton() {
    const btn = document.getElementById('createUserSubmit');
    btn.disabled = false;
    btn.innerHTML = 'Create Account';
}

function openEditUserModal(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    document.getElementById('editUserId').value = user.id;
    document.getElementById('editUsername').value = user.username;
    document.getElementById('editBadge').value = user.badge;
    document.getElementById('editName').value = user.name;
    document.getElementById('editRank').value = user.rank;
    document.getElementById('editStatus').value = user.isActive ? 'true' : 'false';
    
    openModal('editUserModal');
}

async function handleEditUser(e) {
    e.preventDefault();
    
    const userId = parseInt(document.getElementById('editUserId').value);
    const badge = document.getElementById('editBadge').value.trim();
    const name = document.getElementById('editName').value.trim();
    const rank = document.getElementById('editRank').value;
    const isActive = document.getElementById('editStatus').value === 'true';
    
    let updatedUser = null;
    
    try {
        const response = await apiCall(`/users/${userId}`, 'PUT', { badge, name, rank, isActive });
        
        if (response && response.success) {
            updatedUser = response.user;
            const currentUser = getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                let userToStore = updatedUser;
                if (!userToStore || !userToStore.profilePhoto) {
                    try {
                        const profileResp = await apiCall('/user/profile');
                        if (profileResp) {
                            userToStore = { ...currentUser, ...profileResp };
                        }
                    } catch (profileErr) {
                        console.error('Error fetching profile:', profileErr);
                    }
                }
                if (userToStore) {
                    localStorage.setItem('tppd_user', JSON.stringify(userToStore));
                }
            }
            showNotification('User updated successfully!', 'success');
            closeModal('editUserModal');
            await loadAllUsers();
        } else {
            showNotification(response.error || 'Failed to update user', 'error');
        }
    } catch (error) {
        console.error('Error updating user:', error);
        showNotification('Error updating user', 'error');
    }
}

function openDeleteUserModal(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    document.getElementById('deleteUserId').value = user.id;
    document.getElementById('deleteUserName').textContent = user.name;
    
    openModal('deleteUserModal');
}

async function confirmDeleteUser() {
    const userId = parseInt(document.getElementById('deleteUserId').value);
    
    try {
        const response = await apiCall(`/users/${userId}`, 'DELETE');
        
        if (response && response.success) {
            showNotification('User removed successfully!', 'success');
            closeModal('deleteUserModal');
            await loadAllUsers();
        } else {
            showNotification(response.error || 'Failed to remove user', 'error');
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        showNotification('Error removing user', 'error');
    }
}

function showNotification(message, type) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.remove(), 3000);
}

window.openEditUserModal = openEditUserModal;
window.openDeleteUserModal = openDeleteUserModal;
window.confirmDeleteUser = confirmDeleteUser;
window.closeModal = closeModal;

setInterval(loadAllUsers, 60000);
