// Payment data storage
let payments = [
    { id: 1, week: 'W34', client: 'Aether Systems', amount: 2400.00, status: 'paid' },
    { id: 2, week: 'W33', client: 'Nexus Lab', amount: 4150.00, status: 'paid' },
    { id: 3, week: 'W32', client: 'Kinetix Media', amount: 1800.00, status: 'pending' },
    { id: 4, week: 'W31', client: 'Oculus Design', amount: 3200.00, status: 'paid' },
    { id: 5, week: 'W30', client: 'Vertex Studio', amount: 900.00, status: 'pending' }
];

let currentFilter = 'all';
let editingId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    renderPayments();
    updateTotal();
    updateLastSync();
    
    // Set up event listeners
    document.getElementById('btn-add').addEventListener('click', () => openModal());
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('payment-form').addEventListener('submit', handleSubmit);
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderPayments();
        });
    });
    
    // Close modal on outside click
    document.getElementById('modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal') {
            closeModal();
        }
    });
});

// Render all payments
function renderPayments() {
    const grid = document.getElementById('payment-grid');
    const filteredPayments = filterPayments();
    
    grid.innerHTML = filteredPayments.map((payment, index) => `
        <div class="payment-row row-${index + 1}" data-id="${payment.id}">
            <div class="week-num">${payment.week}</div>
            <div class="client-info">${payment.client}</div>
            <div class="amount">$${payment.amount.toFixed(2)}</div>
            <div class="action-icons">
                <button class="icon-btn" onclick="editPayment(${payment.id})" title="Edit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="icon-btn" onclick="deletePayment(${payment.id})" title="Delete">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
            <div style="position: relative; display: flex; align-items: center; gap: 1rem;">
                <span class="status-label">${payment.status === 'paid' ? 'Settled' : 'Awaiting'}</span>
                <div class="status-pill ${payment.status === 'paid' ? 'status-paid' : 'status-pending'}" 
                     onclick="toggleStatus(${payment.id})"></div>
            </div>
        </div>
    `).join('');
}

// Filter payments based on current filter
function filterPayments() {
    if (currentFilter === 'all') {
        return payments;
    } else if (currentFilter === 'paid') {
        return payments.filter(p => p.status === 'paid');
    } else if (currentFilter === 'pending') {
        return payments.filter(p => p.status === 'pending');
    }
    return payments;
}

// Toggle payment status
function toggleStatus(id) {
    const payment = payments.find(p => p.id === id);
    if (payment) {
        payment.status = payment.status === 'paid' ? 'pending' : 'paid';
        renderPayments();
        updateTotal();
        
        // Animate the change
        const row = document.querySelector(`[data-id="${id}"]`);
        if (row) {
            row.style.transform = 'scale(0.99)';
            setTimeout(() => {
                row.style.transform = '';
            }, 100);
        }
    }
}

// Update total display
function updateTotal() {
    const total = payments
        .filter(p => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0);
    
    document.getElementById('total-amount').textContent = `$${total.toFixed(2)}`;
}

// Update last sync time
function updateLastSync() {
    const now = new Date();
    const time = now.toTimeString().split(' ')[0].slice(0, 5);
    document.getElementById('last-sync').textContent = `LAST SYNC: ${time} GMT`;
}

// Open modal for add/edit
function openModal(payment = null) {
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    const submitBtn = document.getElementById('submit-btn');
    const form = document.getElementById('payment-form');
    
    if (payment) {
        title.textContent = 'Edit Entry';
        submitBtn.textContent = 'Update';
        editingId = payment.id;
        
        document.getElementById('week').value = payment.week;
        document.getElementById('client').value = payment.client;
        document.getElementById('amount').value = payment.amount.toFixed(2);
        document.getElementById('status').value = payment.status;
    } else {
        title.textContent = 'New Entry';
        submitBtn.textContent = 'Add Entry';
        editingId = null;
        form.reset();
        
        // Auto-generate next week number
        const lastWeek = payments.length > 0 ? parseInt(payments[0].week.substring(1)) : 34;
        document.getElementById('week').value = `W${lastWeek + 1}`;
    }
    
    modal.classList.add('active');
}

// Close modal
function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('active');
    editingId = null;
    document.getElementById('payment-form').reset();
}

// Handle form submission
function handleSubmit(e) {
    e.preventDefault();
    
    const week = document.getElementById('week').value;
    const client = document.getElementById('client').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const status = document.getElementById('status').value;
    
    if (editingId) {
        // Update existing payment
        const payment = payments.find(p => p.id === editingId);
        if (payment) {
            payment.week = week;
            payment.client = client;
            payment.amount = amount;
            payment.status = status;
        }
    } else {
        // Add new payment
        const newId = payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1;
        payments.unshift({
            id: newId,
            week,
            client,
            amount,
            status
        });
    }
    
    renderPayments();
    updateTotal();
    closeModal();
}

// Edit payment
function editPayment(id) {
    const payment = payments.find(p => p.id === id);
    if (payment) {
        openModal(payment);
    }
}

// Delete payment
function deletePayment(id) {
    if (confirm('Are you sure you want to delete this entry?')) {
        payments = payments.filter(p => p.id !== id);
        renderPayments();
        updateTotal();
    }
}

// Export data as JSON
function exportData() {
    const dataStr = JSON.stringify(payments, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payment-ledger-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// Import data from JSON
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                if (Array.isArray(importedData)) {
                    payments = importedData;
                    renderPayments();
                    updateTotal();
                    alert('Data imported successfully!');
                }
            } catch (error) {
                alert('Error importing data. Please check the file format.');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// Update sync time every minute
setInterval(updateLastSync, 60000);
