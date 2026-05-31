// TPPD Dashboard - Fully Functional

document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    updateUserInfo();
    await updateWelcomeSection();
    await loadAnnouncements();
});

async function updateWelcomeSection() {
    const user = getCurrentUser();
    if (!user) return;
    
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
    
    const avatar = document.getElementById('userAvatar');
    const name = document.getElementById('welcomeName');
    const rank = document.getElementById('welcomeRank');
    const badge = document.getElementById('userBadge');
    const rankBadge = document.getElementById('userRankBadge');
    
    if (name) name.textContent = `Welcome, ${user.name}`;
    if (rank) rank.textContent = `Rank: ${user.rank}`;
    if (badge) badge.textContent = `Badge: ${user.badge}`;
    if (rankBadge) rankBadge.textContent = user.rank;
    
    if (user.profilePhoto) {
        if (avatar) {
            avatar.textContent = '';
            avatar.style.backgroundImage = `url(${user.profilePhoto})`;
            avatar.style.backgroundSize = 'cover';
            avatar.style.backgroundPosition = 'center';
        }
    } else {
        if (avatar) avatar.textContent = rankEmojis[user.rank] || '👮';
    }
}

async function loadAnnouncements() {
    try {
        const response = await apiCall('/announcements');
        const container = document.getElementById('announcementList');
        
        if (!response || response.length === 0) {
            container.innerHTML = '<div class="empty-state">No announcements at this time</div>';
            return;
        }
        
        container.innerHTML = response.map(ann => `
            <div class="announcement-item ${ann.important ? 'important' : ''}">
                <h3>${ann.title}</h3>
                <p>${ann.content}</p>
                <span class="announcement-meta">
                    Posted by <strong>${ann.author}</strong> • ${formatDate(ann.date)}
                </span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading announcements:', error);
        document.getElementById('announcementList').innerHTML = 
            '<div class="empty-state">Error loading announcements</div>';
    }
}

function formatDate(dateString) {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return date.toLocaleDateString();
}

// Auto-refresh every 30 seconds
setInterval(loadAnnouncements, 30000);