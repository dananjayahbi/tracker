// Payment data storage
const STORAGE_KEY = 'payment_ledger_data';
const TEMPLATES_KEY = 'payment_ledger_templates';
const DEFAULT_PAYMENTS = [
    { id: 1, month: 2, week: 3, client: 'Entry', amount: 2400.00, status: 'paid', isDefault: false },
    { id: 2, month: 2, week: 2, client: 'Entry', amount: 4150.00, status: 'paid', isDefault: false },
    { id: 3, month: 2, week: 1, client: 'Entry', amount: 1800.00, status: 'pending', isDefault: false },
    { id: 4, month: 1, week: 4, client: 'Entry', amount: 3200.00, status: 'paid', isDefault: false },
    { id: 5, month: 1, week: 3, client: 'Entry', amount: 900.00, status: 'pending', isDefault: false }
];

// Default entry templates (week, amount)
const DEFAULT_TEMPLATES = [
    { id: 1, week: 1, amount: 1000.00, description: 'Week 1 Payment' },
    { id: 2, week: 2, amount: 1000.00, description: 'Week 2 Payment' },
    { id: 3, week: 3, amount: 1000.00, description: 'Week 3 Payment' },
    { id: 4, week: 4, amount: 1000.00, description: 'Week 4 Payment' }
];

let payments = [];
let templates = [];
let currentFilter = 'all';
let editingId = null;
let currentMonth = new Date().getMonth() + 1; // 1-12
let rangeFrom = null;
let rangeTo = null;

// Initialize data from localStorage or use defaults
function initializeData() {
    const savedData = loadFromLocalStorage(STORAGE_KEY);
    const savedTemplates = loadFromLocalStorage(TEMPLATES_KEY);
    
    if (savedData && Array.isArray(savedData)) {
        payments = savedData;
    } else {
        payments = [...DEFAULT_PAYMENTS];
        saveData();
    }
    
    if (savedTemplates && Array.isArray(savedTemplates)) {
        templates = savedTemplates;
    } else {
        templates = [...DEFAULT_TEMPLATES];
        saveTemplates();
    }
    
    // Generate default entries for current month if they don't exist
    generateDefaultEntriesForMonth(currentMonth);
}

// Save data to localStorage
function saveData() {
    return saveToLocalStorage(STORAGE_KEY, payments);
}

// Save templates to localStorage
function saveTemplates() {
    return saveToLocalStorage(TEMPLATES_KEY, templates);
}

// Generate default entries for a specific month from templates
function generateDefaultEntriesForMonth(month) {
    // Check if month already has default entries
    const hasDefaults = payments.some(p => p.month === month && p.isDefault);
    if (hasDefaults) return;
    
    // Generate from templates
    templates.forEach(template => {
        const newId = payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1;
        payments.push({
            id: newId,
            month: month,
            week: template.week,
            client: template.description || 'Entry',
            amount: template.amount,
            status: 'pending',
            isDefault: true
        });
    });
    
    saveData();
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
        status,
        isDefault: false  // User-added entries are not defaults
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

// Calculate all-time total
function calculateAllTimeTotal() {
    return payments
        .filter(p => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0);
}

// Calculate range total
function calculateRangeTotal(fromMonth, toMonth) {
    return payments
        .filter(p => p.status === 'paid' && p.month >= fromMonth && p.month <= toMonth)
        .reduce((sum, p) => sum + p.amount, 0);
}

// Get templates
function getTemplates() {
    return templates;
}

// Add template
function addTemplate(week, amount, description) {
    const id = templates.length > 0 ? Math.max(...templates.map(t => t.id || 0)) + 1 : 1;
    const newTemplate = { id, week, amount, description };
    templates.push(newTemplate);
    saveTemplates();
    
    // Apply to current month and forward
    // Remove existing default entries and regenerate all
    for (let month = currentMonth; month <= 12; month++) {
        // Remove old default entries for this month
        payments = payments.filter(p => !(p.month === month && p.isDefault));
        
        // Generate all default entries from all templates
        templates.forEach(template => {
            const newId = payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1;
            payments.push({
                id: newId,
                month: month,
                week: template.week,
                client: template.description || 'Entry',
                amount: template.amount,
                status: 'pending',
                isDefault: true
            });
        });
    }
    
    saveData();
    return newTemplate;
}

// Update template
function updateTemplate(templateId, week, amount, description) {
    const index = templates.findIndex(t => t.id === templateId);
    if (index !== -1) {
        templates[index] = { id: templateId, week, amount, description };
        saveTemplates();
        
        // Update future months only (not past)
        for (let month = currentMonth; month <= 12; month++) {
            // Remove old default entries for this month
            payments = payments.filter(p => !(p.month === month && p.isDefault));
            // Regenerate from updated templates
            templates.forEach(template => {
                const newId = payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1;
                payments.push({
                    id: newId,
                    month: month,
                    week: template.week,
                    client: template.description || 'Entry',
                    amount: template.amount,
                    status: 'pending',
                    isDefault: true
                });
            });
        }
        saveData();
        return true;
    }
    return false;
}

// Delete template
function deleteTemplate(templateId) {
    const index = templates.findIndex(t => t.id === templateId);
    if (index !== -1) {
        templates.splice(index, 1);
        saveTemplates();
        
        // Remove from future months only
        for (let month = currentMonth; month <= 12; month++) {
            payments = payments.filter(p => !(p.month === month && p.isDefault));
            // Regenerate remaining templates
            templates.forEach(template => {
                const newId = payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1;
                payments.push({
                    id: newId,
                    month: month,
                    week: template.week,
                    client: template.description || 'Entry',
                    amount: template.amount,
                    status: 'pending',
                    isDefault: true
                });
            });
        }
        saveData();
        return true;
    }
    return false;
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

// Get full month name for range selector (same as getMonthName now)
function getFullMonthName(month) {
    return getMonthName(month);
}

// Set range
function setRange(from, to) {
    rangeFrom = from;
    rangeTo = to;
}

// Get range
function getRange() {
    return { from: rangeFrom, to: rangeTo };
}

// Clear range
function clearRange() {
    rangeFrom = null;
    rangeTo = null;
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
