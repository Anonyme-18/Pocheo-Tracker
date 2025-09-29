// Utility functions for Pocheo Tracker

// Currency formatting
function formatAmount(amount, currency) {
    const currencyInfo = config.currencies[currency];
    const numAmount = parseFloat(amount);

    if (!currencyInfo) return `${numAmount} ${currency}`;

    let formatted;

    if (currency === 'JPY') {
        formatted = numAmount.toLocaleString(currencyInfo.locale);
    } else if (currency === 'XOF') {
        formatted = numAmount.toLocaleString(currencyInfo.locale);
    } else {
        formatted = numAmount.toLocaleString(currencyInfo.locale, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    return currencyInfo.position === 'before'
        ? `${currencyInfo.symbol} ${formatted}`
        : `${formatted} ${currencyInfo.symbol}`;
}

// Date formatting
function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

function formatDateTime(dateStr, timeStr) {
    const date = new Date(`${dateStr}T${timeStr || '00:00'}:00`);
    return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Get relative time (e.g., "il y a 2 jours")
function getRelativeTime(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return "Hier";
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaines`;
    if (diffDays < 365) return `Il y a ${Math.floor(diffDays / 30)} mois`;
    return `Il y a ${Math.floor(diffDays / 365)} ans`;
}

// Category utilities
function getCategoryIcon(category) {
    return config.categories[category]?.icon || config.categories.autres.icon;
}

function getCategoryLabel(category) {
    return config.categories[category]?.label || config.categories.autres.label;
}

function getCategoryColor(category) {
    const color = config.categories[category]?.color || config.categories.autres.color;
    return `category-badge ${color}`;
}

// Currency utilities
function getCurrencyIcon(currency) {
    const icons = {
        'XOF': '💰',
        'EUR': '💶',
        'USD': '💵',
        'GBP': '💷',
        'JPY': '💴',
        'NGN': '🏦',
        'GHS': '🛍️'
    };
    return icons[currency] || '💰';
}

function getCurrencyBadgeClass(currency) {
    return `currency-badge ${currency.toLowerCase()}`;
}

// Notification system
function showNotification(message, type = 'info', duration = 3000) {
    const container = document.getElementById('notification-container');

    const colors = {
        success: 'bg-emerald-500 text-white',
        error: 'bg-red-500 text-white',
        warning: 'bg-amber-500 text-white',
        info: 'bg-blue-500 text-white'
    };

    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };

    const notification = document.createElement('div');
    notification.className = `notification px-6 py-3 rounded-lg shadow-lg z-50 flex items-center gap-3 ${colors[type]} max-w-sm`;
    notification.innerHTML = `
        <span class="text-lg">${icons[type]}</span>
        <span class="flex-1">${message}</span>
        <button onclick="this.parentElement.remove()" class="text-white hover:text-gray-200">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
            </svg>
        </button>
    `;

    container.appendChild(notification);

    // Show animation
    setTimeout(() => notification.classList.add('show'), 10);

    // Auto hide
    if (duration > 0) {
        setTimeout(() => {
            notification.classList.add('hide');
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }

    return notification;
}

// Loading states
function showLoading(element, text = 'Chargement...') {
    const originalContent = element.innerHTML;
    element.innerHTML = `
        <div class="flex items-center justify-center gap-2">
            <div class="loading-dots">
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
            </div>
            <span>${text}</span>
        </div>
    `;
    element.disabled = true;

    return () => {
        element.innerHTML = originalContent;
        element.disabled = false;
    };
}

// Image utilities
function resizeImage(file, maxWidth = 800, maxHeight = 600, quality = 0.8) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = function () {
            // Calculate new dimensions
            let { width, height } = img;

            if (width > height) {
                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width *= maxHeight / height;
                    height = maxHeight;
                }
            }

            canvas.width = width;
            canvas.height = height;

            // Draw and compress
            ctx.drawImage(img, 0, 0, width, height);
            canvas.toBlob(resolve, 'image/jpeg', quality);
        };

        img.src = URL.createObjectURL(file);
    });
}

function validateImageFile(file) {
    const errors = [];

    if (!config.app.supportedImageTypes.includes(file.type)) {
        errors.push('Format d\'image non supporté. Utilisez JPG, PNG ou WebP.');
    }

    if (file.size > config.app.maxProfileImageSize) {
        errors.push(`L'image est trop grande. Taille maximale: ${Math.round(config.app.maxProfileImageSize / 1024 / 1024)}MB`);
    }

    return errors;
}

// Data validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    const errors = [];

    if (password.length < 6) {
        errors.push('Le mot de passe doit contenir au moins 6 caractères');
    }

    return errors;
}

function sanitizeInput(input) {
    if (typeof input !== 'string') return input;

    return input
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .trim();
}

// Array utilities
function groupBy(array, key) {
    return array.reduce((groups, item) => {
        const group = (groups[item[key]] = groups[item[key]] || []);
        group.push(item);
        return groups;
    }, {});
}

function sum(array, key) {
    return array.reduce((total, item) => total + (key ? item[key] : item), 0);
}

function average(array, key) {
    if (array.length === 0) return 0;
    return sum(array, key) / array.length;
}

// Date utilities
function getDateRange(period) {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    switch (period) {
        case 'today':
            return { start: today, end: today };

        case 'yesterday':
            const yesterday = new Date(now);
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            return { start: yesterdayStr, end: yesterdayStr };

        case 'week':
            const weekStart = new Date(now);
            weekStart.setDate(weekStart.getDate() - 6);
            return {
                start: weekStart.toISOString().split('T')[0],
                end: today
            };

        case 'month':
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            return {
                start: monthStart.toISOString().split('T')[0],
                end: today
            };

        case 'year':
            const yearStart = new Date(now.getFullYear(), 0, 1);
            return {
                start: yearStart.toISOString().split('T')[0],
                end: today
            };

        default:
            return { start: null, end: null };
    }
}

function getDaysInRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

// Export utilities
function exportToCSV(data, filename) {
    const headers = Object.keys(data[0] || {});
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            const value = row[header];
            // Escape quotes and wrap in quotes if contains comma
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Debounce utility
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
}

// Local storage helpers
function setLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

function getLocalStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error('Error reading from localStorage:', error);
        return defaultValue;
    }
}

// Color utilities for charts
function getColorPalette(count) {
    const colors = [
        '#10b981', '#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444',
        '#6b7280', '#84cc16', '#f97316', '#ec4899', '#14b8a6',
        '#8b5a3c', '#6366f1', '#d946ef', '#06b6d4', '#84cc16'
    ];

    return colors.slice(0, count);
}

// Text utilities
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Math utilities
function roundToTwo(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
}

function percentageChange(oldVal, newVal) {
    if (oldVal === 0) return newVal === 0 ? 0 : 100;
    return ((newVal - oldVal) / Math.abs(oldVal)) * 100;
}