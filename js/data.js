// Payment data storage
const STORAGE_KEY = 'payment_ledger_data';
const DEFAULT_PAYMENTS = [
    { id: 1, month: 2, week: 3, client: 'Aether Systems', amount: 2400.00, status: 'paid' },
    { id: 2, month: 2, week: 2, client: 'Nexus Lab', amount: 4150.00, status: 'paid' },
    { id: 3, month: 2, week: 1, client: 'Kinetix Media', amount: 1800.00, status: 'pending' },
    { id: 4, month: 1, week: 4, client: 'Oculus Design', amount: 3200.00, status: 'paid' },
    { id: 5, month: 1, week: 3, client: 'Vertex Studio', amount: 900.00, status: 'pending' }
];

let payments = [];
let currentFilter = 'all';
let editingId = null;
let currentMonth = new Date().getMonth() + 1; // 1-12

// Initialize data from localStorage or use defaults
function initializeData() {
    const savedData = loadFromLocalStorage(STORAGE_KEY);
    if (savedData && Array.isArray(savedData)) {
        payments = savedData;
    } else {
        payments = [...DEFAULT_PAYMENTS];
        saveData();
    }
}

// Save data to localStorage
function saveData() {
    return saveToLocalStorage(STORAGE_KEY, payments);
}

// Get all payments
function getPayments() {
    return payments;
}

// Get filtered payments
function getFilteredPayments() {
    // First filter by current month
    let filtered = payments.filter(p => p.month === currentMonth);
    
    // Then apply status filter
    if (currentFilter === 'paid') {
        filtered = filtered.filter(p => p.status === 'paid');
    } else if (currentFilter === 'pending') {
        filtered = filtered.filter(p => p.status === 'pending');
    }
    
    return filtered;
}

// Get payment by ID
function getPaymentById(id) {
    return payments.find(p => p.id === id);
}

// Add new payment
function addPayment(month, week, amount, status) {
    const newId = payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1;
    const newPayment = {
        id: newId,
        month,
        week,
        client: 'Entry',
        amount,
        status
    };
    payments.unshift(newPayment);
    saveData();
    return newPayment;
}

// Update payment
function updatePayment(id, month, week, amount, status) {
    const payment = payments.find(p => p.id === id);
    if (payment) {
        payment.month = month;
        payment.week = week;
        payment.amount = amount;
        payment.status = status;
        saveData();
        return true;
    }
    return false;
}

// Delete payment
function deletePayment(id) {
    const index = payments.findIndex(p => p.id === id);
    if (index !== -1) {
        payments.splice(index, 1);
        saveData();
        return true;
    }
    return false;
}

// Toggle payment status
function togglePaymentStatus(id) {
    const payment = payments.find(p => p.id === id);
    if (payment) {
        payment.status = payment.status === 'paid' ? 'pending' : 'paid';
        saveData();
        return payment;
    }
    return null;
}

// Calculate total paid amount
function calculateTotal() {
    return payments
        .filter(p => p.status === 'paid' && p.month === currentMonth)
        .reduce((sum, p) => sum + p.amount, 0);
}

// Set current filter
function setFilter(filter) {
    currentFilter = filter;
}

// Get current filter
function getFilter() {
    return currentFilter;
}

// Set current month
function setCurrentMonth(month) {
    currentMonth = month;
}

// Get current month
function getCurrentMonth() {
    return currentMonth;
}

// Navigate to next month
function nextMonth() {
    if (currentMonth < 12) {
        currentMonth++;
    }
    return currentMonth;
}

// Navigate to previous month
function previousMonth() {
    if (currentMonth > 1) {
        currentMonth--;
    }
    return currentMonth;
}

// Check if there are payments in a specific month
function hasPaymentsInMonth(month) {
    return payments.some(p => p.month === month);
}

// Get month name
function getMonthName(month) {
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[month - 1] || 'Unknown';
}

// Set editing ID
function setEditingId(id) {
    editingId = id;
}

// Get editing ID
function getEditingId() {
    return editingId;
}

// Import data
function importData(data) {
    if (Array.isArray(data)) {
        payments = data;
        saveData();
        return true;
    }
    return false;
}

// Export data
function exportData() {
    return JSON.stringify(payments, null, 2);
}
