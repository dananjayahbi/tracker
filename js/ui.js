// Render all payments
function renderPayments() {
    const grid = document.getElementById('payment-grid');
    const filteredPayments = getFilteredPayments();
    
    grid.innerHTML = filteredPayments.map((payment, index) => `
        <div class="payment-row row-${index + 1} ${payment.isDefault ? 'is-default' : ''}" data-id="${payment.id}">
            <div class="week-num">M${payment.month}W${payment.week}</div>
            <div class="client-info">${payment.client}</div>
            <div class="amount">Rs. ${payment.amount.toFixed(2)}</div>
            <div class="action-icons">
                <button class="icon-btn" onclick="handleEditPayment(${payment.id})" title="Edit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="icon-btn" onclick="handleDeletePayment(${payment.id})" title="Delete">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
            <div style="position: relative; display: flex; align-items: center; gap: 1rem;">
                <span class="status-label">${payment.status === 'paid' ? 'Settled' : 'Awaiting'}</span>
                <div class="status-pill ${payment.status === 'paid' ? 'status-paid' : 'status-pending'}" 
                     onclick="handleToggleStatus(${payment.id})"></div>
            </div>
        </div>
    `).join('');
}

// Update all balance displays
function updateBalances() {
    // Current month balance
    const currentTotal = calculateTotal();
    document.getElementById('current-balance').textContent = `Rs. ${currentTotal.toFixed(2)}`;
    
    // All-time balance
    const alltimeTotal = calculateAllTimeTotal();
    document.getElementById('alltime-balance').textContent = `Rs. ${alltimeTotal.toFixed(2)}`;
    
    // Range balance (if range is set)
    const range = getRange();
    if (range.from && range.to) {
        const rangeTotal = calculateRangeTotal(range.from, range.to);
        document.getElementById('range-balance').textContent = `Rs. ${rangeTotal.toFixed(2)}`;
        document.getElementById('range-balance-card').style.display = 'block';
    } else {
        document.getElementById('range-balance-card').style.display = 'none';
    }
}

// Update month display
function updateMonthDisplay() {
    const month = getCurrentMonth();
    const monthName = getMonthName(month);
    document.getElementById('month-name').textContent = monthName;
    
    // Update navigation button states
    const prevBtn = document.getElementById('prev-month');
    const nextBtn = document.getElementById('next-month');
    
    prevBtn.disabled = month === 1;
    nextBtn.disabled = month === 12;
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
        setEditingId(payment.id);
        
        document.getElementById('month').value = payment.month;
        document.getElementById('week').value = payment.week;
        document.getElementById('amount').value = payment.amount.toFixed(2);
        document.getElementById('status').value = payment.status;
    } else {
        title.textContent = 'New Entry';
        submitBtn.textContent = 'Add Entry';
        setEditingId(null);
        form.reset();
        
        // Set defaults
        document.getElementById('month').value = getCurrentMonth().toString();
        document.getElementById('week').value = '1';
        document.getElementById('status').value = 'pending';
    }
    
    modal.classList.add('active');
}

// Close modal
function closeModal() {
    const modal = document.getElementById('modal');
    modal.classList.remove('active');
    setEditingId(null);
}

// Open template modal
function openTemplateModal() {
    const modal = document.getElementById('template-modal');
    renderTemplates();
    modal.classList.add('active');
}

// Close template modal
function closeTemplateModal() {
    const modal = document.getElementById('template-modal');
    modal.classList.remove('active');
}

// Make globally accessible
window.closeTemplateModal = closeTemplateModal;

// Render templates
function renderTemplates() {
    const container = document.getElementById('template-list');
    const templates = getTemplates();
    
    if (templates.length === 0) {
        container.innerHTML = '<p style="color: var(--text-dim); font-size: 0.85rem;">No templates yet. Add one below.</p>';
        return;
    }
    
    container.innerHTML = templates.map(template => `
        <div class="template-item">
            <div class="template-info">
                <span class="template-week">Week ${template.week}</span>
                <span class="template-amount">Rs. ${template.amount.toFixed(2)}</span>
                <span class="template-description">${template.description || ''}</span>
            </div>
            <div class="template-actions">
                <button onclick="handleDeleteTemplate(${template.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Populate range selectors
function populateRangeSelectors() {
    const fromSelect = document.getElementById('range-from');
    const toSelect = document.getElementById('range-to');
    
    const options = Array.from({length: 12}, (_, i) => {
        const month = i + 1;
        return `<option value="${month}">${getFullMonthName(month)}</option>`;
    }).join('');
    
    fromSelect.innerHTML = '<option value="">Select Month</option>' + options;
    toSelect.innerHTML = '<option value="">Select Month</option>' + options;
}

// Show range selector
function showRangeSelector() {
    const selector = document.getElementById('range-selector');
    selector.style.display = 'flex';
    populateRangeSelectors();
}

// Hide range selector
function hideRangeSelector() {
    const selector = document.getElementById('range-selector');
    selector.style.display = 'none';
}

// Animate row
function animateRow(id) {
    const row = document.querySelector(`[data-id="${id}"]`);
    if (row) {
        row.style.transform = 'scale(0.99)';
        setTimeout(() => {
            row.style.transform = '';
        }, 100);
    }
}
