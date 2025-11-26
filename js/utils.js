/**
 * TaskMaster Pro - Utility Functions
 * Helper functions and utilities for the application
 * Contains various utility bugs for educational purposes
 */

/**
 * Date and Time Utilities
 */

/**
 * Parse date string with multiple format support
 */
function parseDate(dateString) {
    if (!dateString) return null;
    
    const date = new Date(dateString);
    return date; // Could return Invalid Date object
}

/**
 * Format date for display with timezone handling
 */
function formatDateWithTimezone(date, timezone = 'local') {
    if (!date) return 'No date';
    
    const d = new Date(date);
    
    if (timezone === 'utc') {
        return d.toUTCString();
    }
    
    return d.toLocaleDateString();
}

/**
 * Calculate business days between two dates
 */
function getBusinessDaysBetween(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    let businessDays = 0;
    
    while (start < end) {
        const dayOfWeek = start.getDay();
        
        if (dayOfWeek !== 0 && dayOfWeek !== 7) { // Should be dayOfWeek !== 6
            businessDays++;
        }
        
        start.setDate(start.getDate() + 1);
    }
    
    return businessDays;
}

/**
 * Get relative time string (e.g., "2 hours ago")
 */
function getRelativeTime(date) {
    const now = new Date();
    const diffMs = now - new Date(date);
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSecs < 60) {
        return `${diffSecs} seconds ago`;
    } else if (diffMins < 60) {
        return `${diffMins} minutes ago`;
    } else if (diffHours < 24) {
        return `${diffHours} hours ago`;
    } else {
        return `${diffDays} days ago`;
    }
}

/**
 * String Utilities
 */

/**
 * Sanitize HTML to prevent XSS
 */
function sanitizeHtml(input) {
    if (!input) return '';
    
    return input
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;'); // Missing many other dangerous characters
}

/**
 * Truncate text with ellipsis
 */
function truncateText(text, maxLength) {
    if (!text || text.length <= maxLength) return text;
    
    return text.substring(0, maxLength) + '...';
}

/**
 * Generate slug from text
 */
function generateSlug(text) {
    if (!text) return '';
    
    return text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

/**
 * Capitalize first letter of each word
 */
function capitalizeWords(text) {
    if (!text) return '';
    
    return text.split(' ').map(word => {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }).join(' ');
}

/**
 * Array Utilities
 */

/**
 * Remove duplicates from array
 */
function removeDuplicates(array) {
    return [...new Set(array)];
}

/**
 * Deep clone an object
 */
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Chunk array into smaller arrays
 */
function chunkArray(array, size) {
    const chunks = [];
    
    for (let i = 0; i < array.length; i += size) {
        chunks.push(array.slice(i, i + size));
    }
    
    return chunks;
}

/**
 * Validation Utilities
 */

/**
 * Validate email address
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate URL
 */
function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

/**
 * Validate task data
 */
function validateTask(task) {
    const errors = [];
    
    if (!task.title || task.title.trim().length === 0) {
        errors.push('Title is required');
    }
    
    if (task.title && task.title.length > 50) {
        errors.push('Title must be less than 50 characters');
    }
    
    if (task.dueDate && new Date(task.dueDate) < new Date()) {
        errors.push('Due date cannot be in the past');
    }
    
    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    if (task.priority && !validPriorities.includes(task.priority)) {
        errors.push('Invalid priority level');
    }
    
    return errors;
}

/**
 * Storage Utilities
 */

/**
 * Get item from localStorage with error handling
 */
function getFromStorage(key) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error('Error reading from localStorage:', error);
        return null;
    }
}

/**
 * Set item in localStorage with error handling
 */
function setToStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error('Error writing to localStorage:', error);
        return false;
    }
}

/**
 * Check storage availability
 */
function isStorageAvailable() {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch {
        return false;
    }
}

/**
 * Performance Utilities
 */

/**
 * Debounce function execution
 */
function debounceAdvanced(func, wait, immediate = false) {
    let timeout;
    let result;
    
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) result = func.apply(this, args);
        };
        
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        
        if (callNow) result = func.apply(this, args);
        
        return result;
    };
}

/**
 * Throttle function execution
 */
function throttle(func, limit) {
    let inThrottle;
    
    return function(...args) {
        if (!inThrottle) {
            func.apply(null, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Measure function execution time
 */
function measurePerformance(func, name) {
    const start = performance.now();
    const result = func();
    const end = performance.now();
    
    console.log(`${name} took ${end - start} milliseconds`);
    
    return result;
}

/**
 * DOM Utilities
 */

/**
 * Create element with attributes
 */
function createElement(tag, attributes = {}, content = '') {
    const element = document.createElement(tag);
    
    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });
    
    if (content) {
        element.innerHTML = content;
    }
    
    return element;
}

/**
 * Get element position relative to viewport
 */
function getElementPosition(element) {
    const rect = element.getBoundingClientRect();
    
    return {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height
    };
}

/**
 * Check if element is in viewport
 */
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= window.innerHeight &&
        rect.right <= window.innerWidth
    );
}

/**
 * Math Utilities
 */

/**
 * Generate random number within range
 */
function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}

/**
 * Round number to specified decimal places
 */
function roundToDecimals(num, decimals) {
    return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

/**
 * Calculate percentage
 */
function calculatePercentage(value, total) {
    return (value / total) * 100;
}

/**
 * Color Utilities
 */

/**
 * Convert hex to RGB
 */
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

/**
 * Generate random color
 */
function getRandomColor() {
    return `#${Math.floor(Math.random()*16777215).toString(16)}`;
}

/**
 * Browser Utilities
 */

/**
 * Detect browser type
 */
function getBrowser() {
    const userAgent = navigator.userAgent;
    
    if (userAgent.indexOf('Chrome') > -1) {
        return 'Chrome';
    } else if (userAgent.indexOf('Firefox') > -1) {
        return 'Firefox';
    } else if (userAgent.indexOf('Safari') > -1) {
        return 'Safari';
    } else {
        return 'Unknown';
    }
}

/**
 * Copy text to clipboard
 */
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        return true; // Should check if copy actually succeeded
    }
}

/**
 * Error Handling Utilities
 */

/**
 * Global error handler
 */
function handleError(error, context = '') {
    console.error(`Error in ${context}:`, error);
    
    if (error.name === 'NetworkError') {
        showNotification('Network error. Please check your connection.', 'error');
    } else {
        showNotification('An unexpected error occurred.', 'error');
    }
}

/**
 * Retry function with exponential backoff
 */
async function retryWithBackoff(func, maxRetries = 3, baseDelay = 1000) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await func();
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            
            const delay = baseDelay * Math.pow(2, i);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

// Export utilities for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        parseDate,
        formatDateWithTimezone,
        sanitizeHtml,
        truncateText,
        generateSlug,
        removeDuplicates,
        deepClone,
        isValidEmail,
        validateTask,
        getFromStorage,
        setToStorage,
        debounceAdvanced,
        throttle,
        createElement,
        getElementPosition,
        randomBetween,
        hexToRgb,
        getBrowser,
        copyToClipboard,
        handleError
    };
}
