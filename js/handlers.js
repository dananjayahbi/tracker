// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const month = parseInt(document.getElementById('month').value);
    const week = parseInt(document.getElementById('week').value);
    const amount = parseFloat(document.getElementById('amount').value);
    const status = document.getElementById('status').value;
    
    const editingId = getEditingId();
    
    if (editingId) {
        // Update existing payment
        updatePayment(editingId, month, week, amount, status);
    } else {
        // Add new payment
        addPayment(month, week, amount, status);
    }
    
    renderPayments();
    updateBalances();
    closeModal();
}

// Handle edit payment
function handleEditPayment(id) {
    const payment = getPaymentById(id);
    if (payment) {
        openModal(payment);
    }
}

// Make function globally accessible
window.handleEditPayment = handleEditPayment;

// Handle delete payment
function handleDeletePayment(id) {
    showConfirm('Are you sure you want to delete this entry?', 'Delete Entry').then((confirmed) => {
        if (confirmed) {
            deletePayment(id);
            renderPayments();
            updateBalances();
        }
    });
}

// Make function globally accessible
window.handleDeletePayment = handleDeletePayment;

// Handle toggle status
function handleToggleStatus(id) {
    const payment = togglePaymentStatus(id);
    if (payment) {
        renderPayments();
        updateBalances();
        animateRow(id);
    }
}

// Make function globally accessible
window.handleToggleStatus = handleToggleStatus;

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
    try {
        const dataStr = exportData();
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        const filename = `payment-ledger-${new Date().toISOString().split('T')[0]}.json`;
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
        
        // Show success feedback
        setTimeout(() => {
            showAlert(`Data exported successfully as ${filename}`, 'Export Complete');
        }, 100);
    } catch (error) {
        console.error('Export error:', error);
        showAlert('Error exporting data. Please try again.', 'Export Failed');
    }
}

// Handle import data
async function handleImportData() {
    // Warn user about overwriting existing data
    const confirmed = await showConfirm(
        'Importing will replace all existing data. Make sure you have exported a backup first. Continue?',
        'Import Data'
    );
    
    if (!confirmed) {
        return;
    }
    
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                if (importData(importedData)) {
                    // Update UI to reflect imported data
                    updateMonthDisplay();
                    renderPayments();
                    updateBalances();
                    await showAlert(`Data imported successfully! Loaded ${importedData.length} entries.`, 'Import Complete');
                } else {
                    await showAlert('Invalid data format. Please ensure the file contains a valid array of payments.', 'Import Failed');
                }
            } catch (error) {
                console.error('Import error:', error);
                await showAlert('Error importing data. Please check the file format and try again.', 'Import Error');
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
    updateBalances();
}

// Handle next month
function handleNextMonth() {
    nextMonth();
    updateMonthDisplay();
    renderPayments();
    updateBalances();
}

// Handle template form submission
function handleTemplateFormSubmit(e) {
    e.preventDefault();
    
    const week = parseInt(document.getElementById('template-week').value);
    const amount = parseFloat(document.getElementById('template-amount').value);
    const description = document.getElementById('template-description').value;
    
    addTemplate(week, amount, description);
    renderTemplates();
    renderPayments();
    updateBalances();
    
    // Reset form
    document.getElementById('template-form').reset();
    
    showAlert('Template added successfully! Default entries will be generated for current and future months.', 'Success');
}

// Handle delete template
function handleDeleteTemplate(templateId) {
    showConfirm('Delete this template? This will remove default entries from current and future months.', 'Delete Template').then((confirmed) => {
        if (confirmed) {
            deleteTemplate(templateId);
            renderTemplates();
            renderPayments();
            updateBalances();
            showAlert('Template deleted successfully.', 'Deleted');
        }
    });
}

// Make globally accessible
window.handleDeleteTemplate = handleDeleteTemplate;

// Handle apply range
function handleApplyRange() {
    const from = parseInt(document.getElementById('range-from').value);
    const to = parseInt(document.getElementById('range-to').value);
    
    if (!from || !to) {
        showAlert('Please select both from and to months.', 'Invalid Range');
        return;
    }
    
    if (from > to) {
        showAlert('From month must be before or equal to To month.', 'Invalid Range');
        return;
    }
    
    setRange(from, to);
    updateBalances();
    showAlert(`Range set: ${getFullMonthName(from)} to ${getFullMonthName(to)}`, 'Range Applied');
}

// Handle clear range
function handleClearRange() {
    clearRange();
    updateBalances();
    document.getElementById('range-from').value = '';
    document.getElementById('range-to').value = '';
    showAlert('Range cleared.', 'Range Cleared');
}

// Handle manage templates button
function handleManageTemplates() {
    openTemplateModal();
}
