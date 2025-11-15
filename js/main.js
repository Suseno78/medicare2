// ===== MAIN JAVASCRIPT FOR MEDICARE =====

// Global variables
let currentTheme = localStorage.getItem('medicare-theme') || 'light';
let dailyTips = [];
let usageStats = JSON.parse(localStorage.getItem('medicare-stats')) || {
    searchCount: 0,
    reminderCount: 0,
    articleViews: 0,
    lastVisit: new Date().toDateString()
};

// ===== THEME MANAGEMENT =====
function initializeTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeButton();
}

function toggleTheme() {
    const themes = ['light', 'dark', 'blue', 'green'];
    const currentIndex = themes.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    
    currentTheme = themes[nextIndex];
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('medicare-theme', currentTheme);
    updateThemeButton();
    
    // Add transition effect
    document.body.style.transition = 'all 0.3s ease';
    setTimeout(() => {
        document.body.style.transition = '';
    }, 300);
}

function updateThemeButton() {
    const themeButton = document.getElementById('themeToggle');
    if (!themeButton) return;
    
    const themeIcons = {
        light: '🌙 Dark',
        dark: '💙 Blue', 
        blue: '🌿 Green',
        green: '☀️ Light'
    };
    
    themeButton.textContent = themeIcons[currentTheme] || '🌙 Mode';
}

// ===== DAILY TIPS MANAGEMENT =====
function loadDailyTips() {
    // Data sudah tersedia langsung dari data.js
    if (window.MediCareData && window.MediCareData.tips) {
        dailyTips = window.MediCareData.tips;
        displayDailyTip();
    } else {
        console.error('Tips data not found. Loading fallback tips...');
        displayFallbackTip();
    }
}

function displayDailyTip() {
    const tipElement = document.getElementById('dailyTip');
    if (!tipElement || dailyTips.length === 0) return;
    
    // Get tip based on current date to ensure same tip per day
    const today = new Date();
    const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
    const tipIndex = dayOfYear % dailyTips.length;
    const todayTip = dailyTips[tipIndex];
    
    tipElement.textContent = todayTip.tip;
    tipElement.classList.add('fade-in');
}

function displayFallbackTip() {
    const tipElement = document.getElementById('dailyTip');
    if (!tipElement) return;
    
    const fallbackTips = [
        "💧 Minum air putih minimal 8 gelas per hari untuk menjaga kesehatan tubuh optimal.",
        "🚶‍♂️ Jalan kaki 30 menit setiap hari dapat meningkatkan kesehatan jantung dan mood.",
        "😴 Tidur 7-8 jam per malam untuk pemulihan tubuh dan pikiran yang optimal."
    ];
    
    const randomTip = fallbackTips[Math.floor(Math.random() * fallbackTips.length)];
    tipElement.textContent = randomTip;
}

// ===== USAGE STATISTICS =====
function updateUsageStats(action) {
    const today = new Date().toDateString();
    
    // Reset stats if it's a new day
    if (usageStats.lastVisit !== today) {
        usageStats.lastVisit = today;
    }
    
    // Update specific action count
    switch(action) {
        case 'search':
            usageStats.searchCount++;
            break;
        case 'reminder':
            usageStats.reminderCount++;
            break;
        case 'article':
            usageStats.articleViews++;
            break;
    }
    
    // Save to localStorage
    localStorage.setItem('medicare-stats', JSON.stringify(usageStats));
}

function getUsageStats() {
    return usageStats;
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'success', duration = 3000) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification alert alert-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'}`;
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <span class="me-2">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <span>${message}</span>
            <button type="button" class="btn-close ms-auto" onclick="this.parentElement.parentElement.remove()"></button>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after duration
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, duration);
}

// ===== UTILITY FUNCTIONS =====
function formatDate(dateString) {
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

function formatTime(timeString) {
    return new Date(`2000-01-01 ${timeString}`).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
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

// ===== SEARCH FUNCTIONALITY =====
function searchData(data, searchTerm, searchFields = ['nama', 'judul', 'kategori']) {
    if (!searchTerm) return data;
    
    const term = searchTerm.toLowerCase();
    return data.filter(item => {
        return searchFields.some(field => {
            const value = item[field];
            return value && value.toLowerCase().includes(term);
        });
    });
}

function filterByCategory(data, category, categoryField = 'kategori') {
    if (!category || category === 'semua') return data;
    return data.filter(item => item[categoryField] === category);
}

// ===== ANIMATION HELPERS =====
function animateElement(element, animationClass, duration = 1000) {
    element.classList.add(animationClass);
    setTimeout(() => {
        element.classList.remove(animationClass);
    }, duration);
}

function fadeInElements(elements, delay = 100) {
    elements.forEach((element, index) => {
        setTimeout(() => {
            element.classList.add('fade-in');
        }, index * delay);
    });
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Theme toggle button
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Navigation active state
    updateActiveNavigation();
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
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
}

function updateActiveNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ===== LOADING MANAGEMENT =====
function showLoading(element) {
    const originalContent = element.innerHTML;
    element.innerHTML = '<div class="loading"></div> Loading...';
    element.disabled = true;
    
    return function hideLoading() {
        element.innerHTML = originalContent;
        element.disabled = false;
    };
}

// ===== LOCAL STORAGE HELPERS =====
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

function loadFromStorage(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return defaultValue;
    }
}

// ===== VALIDATION HELPERS =====
function validateRequired(fields) {
    const errors = [];
    
    fields.forEach(field => {
        const element = document.getElementById(field.id);
        if (!element || !element.value.trim()) {
            errors.push(field.message);
            if (element) {
                element.classList.add('is-invalid');
            }
        } else {
            if (element) {
                element.classList.remove('is-invalid');
            }
        }
    });
    
    return errors;
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateTime(timeString) {
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(timeString);
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize theme
    initializeTheme();
    
    // Load daily tips
    loadDailyTips();
    
    // Setup event listeners
    setupEventListeners();
    
    // Add fade-in animation to main content
    const mainContent = document.querySelector('main') || document.querySelector('.container');
    if (mainContent) {
        mainContent.classList.add('fade-in');
    }
    
    // Update visit count
    updateUsageStats('visit');
    
    console.log('MediCare application initialized successfully! 💊');
});

// ===== ERROR HANDLING =====
window.addEventListener('error', function(event) {
    console.error('JavaScript Error:', event.error);
    showNotification('Terjadi kesalahan pada aplikasi. Silakan refresh halaman.', 'error');
});

// ===== EXPORT FOR OTHER MODULES =====
window.MediCare = {
    showNotification,
    updateUsageStats,
    getUsageStats,
    searchData,
    filterByCategory,
    formatDate,
    formatTime,
    generateId,
    saveToStorage,
    loadFromStorage,
    validateRequired,
    validateEmail,
    validateTime,
    animateElement,
    fadeInElements,
    debounce
};
