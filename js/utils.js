// Utility functions

// Format currency
function formatCurrency(amount) {
    return `Rs. ${amount.toFixed(2)}`;
}

// Format period (Month + Week)
function formatPeriod(month, week) {
    return `M${month}W${week}`;
}

// Get current timestamp
function getCurrentTimestamp() {
    return new Date().toISOString();
}

// Debounce function for performance optimization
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

// Validate amount input
function validateAmount(amount) {
    const num = parseFloat(amount);
    return !isNaN(num) && num > 0;
}

// Validate period
function validatePeriod(month, week) {
    const m = parseInt(month);
    const w = parseInt(week);
    return m >= 1 && m <= 12 && w >= 1 && w <= 4;
}

// Sort payments by period (descending)
function sortPaymentsByPeriod(payments) {
    return [...payments].sort((a, b) => {
        if (a.month !== b.month) {
            return b.month - a.month;
        }
        return b.week - a.week;
    });
}

// Calculate statistics
function calculateStatistics(payments) {
    const total = payments.reduce((sum, p) => sum + p.amount, 0);
    const paid = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
    const pending = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
    
    return {
        total,
        paid,
        pending,
        count: payments.length,
        paidCount: payments.filter(p => p.status === 'paid').length,
        pendingCount: payments.filter(p => p.status === 'pending').length
    };
}

// Local storage operations
function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

function loadFromLocalStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return null;
    }
}

function removeFromLocalStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error('Error removing from localStorage:', error);
        return false;
    }
}

// Custom Alert Dialog
function showAlert(message, title = 'Notice') {
    return new Promise((resolve) => {
        const dialog = document.getElementById('alert-dialog');
        const titleEl = document.getElementById('alert-title');
        const messageEl = document.getElementById('alert-message');
        const okBtn = document.getElementById('alert-ok');
        
        titleEl.textContent = title;
        messageEl.textContent = message;
        dialog.classList.add('active');
        
        const handleOk = () => {
            dialog.classList.remove('active');
            okBtn.removeEventListener('click', handleOk);
            resolve(true);
        };
        
        okBtn.addEventListener('click', handleOk);
    });
}

// Custom Confirm Dialog
function showConfirm(message, title = 'Confirm') {
    return new Promise((resolve) => {
        const dialog = document.getElementById('confirm-dialog');
        const titleEl = document.getElementById('confirm-title');
        const messageEl = document.getElementById('confirm-message');
        const okBtn = document.getElementById('confirm-ok');
        const cancelBtn = document.getElementById('confirm-cancel');
        
        titleEl.textContent = title;
        messageEl.textContent = message;
        dialog.classList.add('active');
        
        const handleOk = () => {
            dialog.classList.remove('active');
            cleanup();
            resolve(true);
        };
        
        const handleCancel = () => {
            dialog.classList.remove('active');
            cleanup();
            resolve(false);
        };
        
        const cleanup = () => {
            okBtn.removeEventListener('click', handleOk);
            cancelBtn.removeEventListener('click', handleCancel);
        };
        
        okBtn.addEventListener('click', handleOk);
        cancelBtn.addEventListener('click', handleCancel);
    });
}
