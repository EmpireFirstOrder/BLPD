// TPPD Profile Manager - Fully Functional

const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api'
    : window.location.origin + '/api';

document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    updateUserInfo();
    loadUserProfile();
    setupProfileHandlers();
});

// Load user profile
async function loadUserProfile() {
    try {
        const response = await apiCall('/user/profile');
        
        if (response) {
            // Update profile display
            document.getElementById('badgeNumber').textContent = response.badge;
            document.getElementById('fullName').textContent = response.name;
            document.getElementById('currentRank').textContent = response.rank;
            document.getElementById('joinDate').textContent = new Date(response.createdAt).toLocaleDateString();
            
            // Update form fields
            const nameParts = response.name.split(' ');
            document.getElementById('firstName').value = nameParts[0] || '';
            document.getElementById('lastName').value = nameParts.slice(1).join(' ') || '';
            document.getElementById('bioInput').value = response.bio || '';
            document.getElementById('contactInput').value = response.contact || '';
            
            // Load profile photo
            if (response.profilePhoto) {
                document.getElementById('profileImage').src = response.profilePhoto;
            }
            
            // Load statistics
            loadUserStatistics();
            
            // Load certifications
            loadCertifications();
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Load user statistics
async function loadUserStatistics() {
    try {
        const response = await apiCall('/user/statistics');
        
        if (response) {
            const statsGrid = document.querySelector('.stats-grid');
            if (statsGrid) {
                statsGrid.innerHTML = `
                    <div class="stat-box">
                        <p class="stat-label">Hours on Duty</p>
                        <p class="stat-value">${response.hoursOnDuty}</p>
                    </div>
                    <div class="stat-box">
                        <p class="stat-label">Arrests Made</p>
                        <p class="stat-value">${response.arrestsMade}</p>
                    </div>
                    <div class="stat-box">
                        <p class="stat-label">Raids Participated</p>
                        <p class="stat-value">${response.raidsParticipated}</p>
                    </div>
                    <div class="stat-box">
                        <p class="stat-label">Commendations</p>
                        <p class="stat-value">${response.commendations}</p>
                    </div>
                `;
            }
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Load certifications
async function loadCertifications() {
    try {
        const response = await apiCall('/user/certifications');
        
        if (response && response.length > 0) {
            const certList = document.querySelector('.certifications-list');
            if (certList) {
                certList.innerHTML = '';
                response.forEach(cert => {
                    const div = document.createElement('div');
                    div.className = 'certification-item';
                    
                    if (cert.completed) {
                        div.innerHTML = `
                            <div class="cert-icon">✓</div>
                            <div class="cert-info">
                                <h4>${cert.name}</h4>
                                <p>Completed: ${new Date(cert.date).toLocaleDateString()}</p>
                            </div>
                        `;
                    } else {
                        div.innerHTML = `
                            <div class="cert-icon">⏳</div>
                            <div class="cert-info">
                                <h4>${cert.name}</h4>
                                <p>In Progress - ${cert.progress}% Complete</p>
                            </div>
                        `;
                    }
                    
                    certList.appendChild(div);
                });
            }
        }
    } catch (error) {
        console.error('Error loading certifications:', error);
    }
}

// Setup profile handlers
function setupProfileHandlers() {
    // Profile photo upload
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        imageUpload.addEventListener('change', handlePhotoUpload);
    }
    
    // Profile form submission
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
}

// Handle photo upload
async function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = async function(event) {
            const photoData = event.target.result;
            
            try {
                const response = await apiCall('/user/profile-photo', 'POST', { photoData });
                
                if (response && response.success) {
                    document.getElementById('profileImage').src = photoData;
                    const userStr = localStorage.getItem('tppd_user');
                    if (userStr) {
                        const currentUser = JSON.parse(userStr);
                        currentUser.profilePhoto = photoData;
                        localStorage.setItem('tppd_user', JSON.stringify(currentUser));
                    }
                    alert('Profile photo updated successfully!');
                } else {
                    alert('Failed to upload photo');
                }
            } catch (error) {
                console.error('Error uploading photo:', error);
                alert('Error uploading photo');
            }
        };
        reader.readAsDataURL(file);
    }
}

// Handle profile update
async function handleProfileUpdate(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const bio = document.getElementById('bioInput').value;
    const contact = document.getElementById('contactInput').value;
    
    try {
        const response = await apiCall('/user/profile', 'PUT', {
            name: `${firstName} ${lastName}`,
            bio,
            contact
        });
        
        if (response && response.success) {
            document.getElementById('fullName').textContent = `${firstName} ${lastName}`;
            const userStr = localStorage.getItem('tppd_user');
            if (userStr) {
                const currentUser = JSON.parse(userStr);
                currentUser.name = `${firstName} ${lastName}`;
                localStorage.setItem('tppd_user', JSON.stringify(currentUser));
            }
            alert('Profile updated successfully!');
        } else {
            alert('Failed to update profile');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('Error updating profile');
    }
}

// Change password
async function changePassword() {
    const currentPassword = prompt('Enter current password:');
    if (!currentPassword) return;
    
    const newPassword = prompt('Enter new password:');
    if (!newPassword) return;
    
    const confirmPassword = prompt('Confirm new password:');
    if (confirmPassword !== newPassword) {
        alert('Passwords do not match');
        return;
    }
    
    try {
        const response = await apiCall('/user/change-password', 'POST', {
            currentPassword,
            newPassword
        });
        
        if (response && response.success) {
            alert('Password changed successfully!');
        } else {
            alert(response.error || 'Failed to change password');
        }
    } catch (error) {
        console.error('Error changing password:', error);
        alert('Error changing password');
    }
}

// Make password change button functional
document.addEventListener('DOMContentLoaded', function() {
    const changePasswordBtns = document.querySelectorAll('button');
    changePasswordBtns.forEach(btn => {
        if (btn.textContent.includes('Change Password')) {
            btn.addEventListener('click', changePassword);
        }
    });
});
