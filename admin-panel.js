let adminStats = {};

document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    updateUserInfo();
    
    const user = getCurrentUser();
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!user || !highCommandRanks.includes(user.rank)) {
        showNotification('You do not have permission to access the Admin Panel', 'error');
        setTimeout(() => window.location.href = 'dashboard.html', 2000);
        return;
    }
    
    await loadAdminStats();
    await loadAnnouncementsCount();
    await loadCertRequests();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('announcementForm').addEventListener('submit', handlePostAnnouncement);
    
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });
}

async function loadAdminStats() {
    try {
        const users = await apiCall('/users');
        const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
        const activeUsers = users.filter(u => u.isActive).length;
        const highCommandCount = users.filter(u => highCommandRanks.includes(u.rank)).length;
        
        document.getElementById('totalOfficers').textContent = users.length;
        document.getElementById('activeOfficers').textContent = activeUsers;
        document.getElementById('highCommandCount').textContent = highCommandCount;
        
        adminStats.totalUsers = users.length;
        adminStats.activeUsers = activeUsers;
        adminStats.highCommandCount = highCommandCount;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

async function loadAnnouncementsCount() {
    try {
        const announcements = await apiCall('/announcements');
        document.getElementById('announcementCount').textContent = announcements ? announcements.length : 0;
    } catch (error) {
        console.error('Error loading announcements count:', error);
    }
}

async function loadCertRequests() {
    try {
        const requests = await apiCall('/certifications/pending');
        const container = document.getElementById('certRequestsList');
        
        if (!requests || requests.length === 0) {
            container.innerHTML = '<div class="empty-state">No pending certification requests</div>';
            return;
        }
        
        container.innerHTML = requests.map(req => `
            <div class="activity-item" style="border-left: 3px solid var(--warning-orange);">
                <div class="details" style="font-weight: 600;">${req.name}</div>
                <div class="user">Requested by: ${req.username}</div>
                ${req.notes ? `<div class="details" style="color: var(--text-secondary); font-size: 13px;">Notes: ${req.notes}</div>` : ''}
                <div class="time">${new Date(req.requestedAt).toLocaleDateString()} ${new Date(req.requestedAt).toLocaleTimeString()}</div>
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <button class="btn" style="background: var(--success-green); padding: 8px 16px;" onclick="respondCertRequest(${req.id}, true)">✓ Approve</button>
                    <button class="btn" style="background: var(--danger-red); padding: 8px 16px;" onclick="respondCertRequest(${req.id}, false)">✗ Deny</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading cert requests:', error);
        document.getElementById('certRequestsList').innerHTML = '<div class="empty-state">Error loading requests</div>';
    }
}

async function respondCertRequest(certId, approved) {
    try {
        const response = await apiCall(`/certifications/${certId}/respond`, 'POST', { approved });
        
        if (response && response.success) {
            showNotification(approved ? 'Certification approved!' : 'Certification denied', approved ? 'success' : 'error');
            await loadCertRequests();
        } else {
            showNotification(response.error || 'Failed to respond', 'error');
        }
    } catch (error) {
        console.error('Error responding to cert:', error);
        showNotification('Error responding to request', 'error');
    }
}

async function loadActivityLogs() {
    try {
        const response = await apiCall('/logs/activity');
        const list = document.getElementById('activityModalList');
        
        if (!response || response.length === 0) {
            list.innerHTML = '<div class="empty-state">No activity logs found</div>';
        } else {
            list.innerHTML = response.slice(0, 50).map(log => {
                const date = new Date(log.timestamp);
                return `
                    <div class="activity-item">
                        <div class="time">${date.toLocaleDateString()} - ${date.toLocaleTimeString()}</div>
                        <div class="details">${log.details}</div>
                        <div class="user">- ${log.user}</div>
                    </div>
                `;
            }).join('');
        }
        
        openModal('activityModal');
    } catch (error) {
        console.error('Error loading activity:', error);
        showNotification('Error loading activity logs', 'error');
    }
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

async function handlePostAnnouncement(e) {
    e.preventDefault();
    
    const btn = document.getElementById('postAnnouncementBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="loading-spinner"></span> Posting...';
    
    const title = document.getElementById('announcementTitle').value.trim();
    const content = document.getElementById('announcementContent').value.trim();
    const important = document.getElementById('announcementImportant').checked;
    
    if (!title || !content) {
        showNotification('Title and content are required', 'error');
        resetAnnouncementButton();
        return;
    }
    
    try {
        const response = await apiCall('/announcements', 'POST', { title, content, important });
        
        if (response && response.success) {
            showNotification('Announcement posted successfully!', 'success');
            closeModal('announcementModal');
            document.getElementById('announcementForm').reset();
            await loadAnnouncementsCount();
        } else {
            showNotification(response.error || 'Failed to post announcement', 'error');
        }
    } catch (error) {
        console.error('Error posting announcement:', error);
        showNotification('Error posting announcement', 'error');
    }
    
    resetAnnouncementButton();
}

function resetAnnouncementButton() {
    const btn = document.getElementById('postAnnouncementBtn');
    btn.disabled = false;
    btn.innerHTML = 'Post Announcement';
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

window.openModal = openModal;
window.closeModal = closeModal;
window.loadActivityLogs = loadActivityLogs;
window.respondCertRequest = respondCertRequest;

setInterval(async () => {
    await loadAdminStats();
    await loadAnnouncementsCount();
    await loadCertRequests();
}, 30000);
