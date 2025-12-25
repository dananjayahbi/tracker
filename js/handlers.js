// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const month = parseInt(document.getElementById('month').value);
    const week = parseInt(document.getElementById('week').value);
    const client = document.getElementById('client').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const status = document.getElementById('status').value;
    
    const editingId = getEditingId();
    
    if (editingId) {
        // Update existing payment
        updatePayment(editingId, month, week, client, amount, status);
    } else {
        // Add new payment
        addPayment(month, week, client, amount, status);
    }
    
    renderPayments();
    updateTotal();
    closeModal();
}

// Handle edit payment
function handleEditPayment(id) {
    const payment = getPaymentById(id);
    if (payment) {
        openModal(payment);
    }
}

// Handle delete payment
function handleDeletePayment(id) {
    if (confirm('Are you sure you want to delete this entry?')) {
        deletePayment(id);
        renderPayments();
        updateTotal();
    }
}

// Handle toggle status
function handleToggleStatus(id) {
    const payment = togglePaymentStatus(id);
    if (payment) {
        renderPayments();
        updateTotal();
        animateRow(id);
    }
}

// Handle filter change
function handleFilterChange(filter) {
    setFilter(filter);
    
    // Update filter button states
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });
    
    renderPayments();
}

// Handle export data
function handleExportData() {
    const dataStr = exportData();
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payment-ledger-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// Handle import data
function handleImportData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                if (importData(importedData)) {
                    renderPayments();
                    updateTotal();
                    alert('Data imported successfully!');
                } else {
                    alert('Invalid data format.');
                }
            } catch (error) {
                alert('Error importing data. Please check the file format.');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// Handle modal outside click
function handleModalOutsideClick(e) {
    if (e.target.id === 'modal') {
        closeModal();
    }
}

// Handle previous month
function handlePreviousMonth() {
    previousMonth();
    updateMonthDisplay();
    renderPayments();
    updateTotal();
}

// Handle next month
function handleNextMonth() {
    nextMonth();
    updateMonthDisplay();
    renderPayments();
    updateTotal();
}
