// Main app initialization
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the app
    initializeApp();
});

function initializeApp() {
    // Initialize data from localStorage
    initializeData();
    
    // Render initial data
    updateMonthDisplay();
    renderPayments();
    updateBalances();
    updateLastSync();
    
    // Set up event listeners
    setupEventListeners();
    
    // Start sync timer
    startSyncTimer();
}

function setupEventListeners() {
    // Add button
    document.getElementById('btn-add').addEventListener('click', () => openModal());
    
    // Export/Import buttons
    document.getElementById('btn-export').addEventListener('click', handleExportData);
    document.getElementById('btn-import').addEventListener('click', handleImportData);
    
    // Modal controls
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    document.getElementById('modal').addEventListener('click', handleModalOutsideClick);
    
    // Form submission
    document.getElementById('payment-form').addEventListener('submit', handleFormSubmit);
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            handleFilterChange(e.target.dataset.filter);
        });
    });
    
    // Month navigation
    document.getElementById('prev-month').addEventListener('click', handlePreviousMonth);
    document.getElementById('next-month').addEventListener('click', handleNextMonth);
    
    // Template management
    document.getElementById('btn-manage-templates').addEventListener('click', handleManageTemplates);
    document.getElementById('template-form').addEventListener('submit', handleTemplateFormSubmit);
    
    // Range selector
    document.getElementById('btn-apply-range').addEventListener('click', handleApplyRange);
    document.getElementById('btn-clear-range').addEventListener('click', handleClearRange);
    
    // Show range selector on all-time balance click
    document.getElementById('alltime-balance').addEventListener('click', () => {
        const selector = document.getElementById('range-selector');
        if (selector.style.display === 'none' || !selector.style.display) {
            showRangeSelector();
        } else {
            hideRangeSelector();
        }
    });
}

function startSyncTimer() {
    // Update sync time every minute
    setInterval(updateLastSync, 60000);
}

// Export functions to global scope for onclick handlers
window.handleEditPayment = handleEditPayment;
window.handleDeletePayment = handleDeletePayment;
window.handleToggleStatus = handleToggleStatus;
window.exportData = handleExportData;
window.importData = handleImportData;
