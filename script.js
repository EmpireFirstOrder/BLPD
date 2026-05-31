// LSP Police Handbook - Interactive Features

// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', function() {
    // Create mobile menu toggle button
    const mobileToggle = document.createElement('button');
    mobileToggle.className = 'mobile-menu-toggle';
    mobileToggle.innerHTML = '☰';
    mobileToggle.setAttribute('aria-label', 'Toggle navigation menu');
    
    if (document.querySelector('.sidebar')) {
        document.body.appendChild(mobileToggle);
        
        mobileToggle.addEventListener('click', function() {
            const sidebar = document.querySelector('.sidebar');
            sidebar.classList.toggle('active');
            this.innerHTML = sidebar.classList.contains('active') ? '✕' : '☰';
        });
        
        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', function(e) {
            const sidebar = document.querySelector('.sidebar');
            const toggle = document.querySelector('.mobile-menu-toggle');
            
            if (window.innerWidth <= 768 && 
                sidebar.classList.contains('active') && 
                !sidebar.contains(e.target) && 
                !toggle.contains(e.target)) {
                sidebar.classList.remove('active');
                toggle.innerHTML = '☰';
            }
        });
    }
});

// Search Functionality
const searchBoxes = document.querySelectorAll('.search-box');
searchBoxes.forEach(searchBox => {
    searchBox.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.card');
        
        cards.forEach(card => {
            const text = card.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
        
        // If search is empty, show all cards
        if (searchTerm === '') {
            cards.forEach(card => card.style.display = 'block');
        }
    });
});

// Table Search for Contraband and Codes pages
const tableSearchBoxes = document.querySelectorAll('input[placeholder*="Search"]');
tableSearchBoxes.forEach(searchBox => {
    searchBox.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        const tables = document.querySelectorAll('.contraband-table tbody tr');
        
        tables.forEach(row => {
            const text = row.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    });
});

// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // This is a placeholder - you'll need to implement actual authentication
        if (username && password) {
            // Simulate login success
            alert('Login functionality needs to be connected to a backend server.');
            // In production, this would redirect to dashboard.html after successful authentication
            // window.location.href = 'dashboard.html';
        } else {
            alert('Please enter both username and password.');
        }
    });
}

// Logout Button Handler
const logoutButtons = document.querySelectorAll('.btn-logout');
logoutButtons.forEach(button => {
    button.addEventListener('click', function() {
        if (confirm('Are you sure you want to logout?')) {
            // In production, this would clear session and redirect to login
            window.location.href = 'index.html';
        }
    });
});

// Smooth Scroll for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add confirmation for delete/remove actions
const removeButtons = document.querySelectorAll('button');
removeButtons.forEach(button => {
    if (button.textContent.includes('Remove') || button.textContent.includes('Delete')) {
        button.addEventListener('click', function(e) {
            if (!confirm('Are you sure you want to remove this item? This action cannot be undone.')) {
                e.preventDefault();
            }
        });
    }
});

// Auto-update "Last Active" timestamps (simulation)
function updateTimestamps() {
    const timestamps = document.querySelectorAll('.update-date, .announcement-meta');
    // This is a placeholder - in production, you'd fetch real timestamps from the server
}

// Update every minute
setInterval(updateTimestamps, 60000);

// Add loading state to buttons on click
document.querySelectorAll('.btn-primary').forEach(button => {
    button.addEventListener('click', function() {
        if (this.type !== 'submit') {
            const originalText = this.innerHTML;
            this.innerHTML = '<span class="loading"></span> Loading...';
            this.disabled = true;
            
            // Simulate loading (remove this in production)
            setTimeout(() => {
                this.innerHTML = originalText;
                this.disabled = false;
            }, 1000);
        }
    });
});

// Highlight current page in navigation
const currentPage = window.location.pathname.split('/').pop();
document.querySelectorAll('.nav-item a').forEach(link => {
    if (link.getAttribute('href') === currentPage) {
        link.parentElement.classList.add('active');
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchBox = document.querySelector('.search-box');
        if (searchBox) {
            searchBox.focus();
        }
    }
    
    // Escape to close mobile menu
    if (e.key === 'Escape') {
        const sidebar = document.querySelector('.sidebar');
        const toggle = document.querySelector('.mobile-menu-toggle');
        if (sidebar && sidebar.classList.contains('active')) {
            sidebar.classList.remove('active');
            if (toggle) toggle.innerHTML = '☰';
        }
    }
});

// Print functionality
function printPage() {
    window.print();
}

// Add print buttons dynamically to handbook pages
if (document.querySelector('.handbook-content') || document.querySelector('.contraband-content')) {
    const headerActions = document.querySelector('.header-actions');
    if (headerActions) {
        const printBtn = document.createElement('button');
        printBtn.className = 'btn';
        printBtn.style.cssText = 'background: var(--secondary-blue); color: white; padding: 10px 20px;';
        printBtn.innerHTML = '🖨️ Print';
        printBtn.onclick = printPage;
        headerActions.appendChild(printBtn);
    }
}

console.log('LSP Police Handbook loaded successfully!');
