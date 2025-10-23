// Transaction Management JavaScript

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadTransactions();
    setupEventListeners();
    setDefaultDate();
    populateCategories();
});

// Setup event listeners
function setupEventListeners() {
    // View filter change
    document.getElementById('viewFilter').addEventListener('change', function() {
        const customRange = document.getElementById('customDateRange');
        if (this.value === 'custom') {
            customRange.style.display = 'flex';
        } else {
            customRange.style.display = 'none';
            loadTransactions();
        }
    });
    
    // Transaction form submit
    document.getElementById('transactionForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveTransaction();
    });
}

// Set default date to today
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('transaction_date').value = today;
}

// Populate category dropdowns
function populateCategories() {
    const categorySelect = document.getElementById('category_id');
    const categoryFilter = document.getElementById('categoryFilter');
    
    // Get initial type
    const type = document.querySelector('input[name="transaction_type"]:checked').value;
    updateCategoryDropdown(categorySelect, type);
    
    // Populate filter with all categories
    categoryFilter.innerHTML = '<option value="all">All Categories</option>';
    
    incomeCategories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.category_id;
        option.textContent = cat.category_name + ' (Income)';
        categoryFilter.appendChild(option);
    });
    
    expenseCategories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.category_id;
        option.textContent = cat.category_name + ' (Expense)';
        categoryFilter.appendChild(option);
    });
}

// Update category options based on transaction type
function updateCategoryOptions() {
    const type = document.querySelector('input[name="transaction_type"]:checked').value;
    const categorySelect = document.getElementById('category_id');
    updateCategoryDropdown(categorySelect, type);
}

function updateCategoryDropdown(selectElement, type) {
    selectElement.innerHTML = '<option value="">Select Category</option>';
    
    const categories = type === 'income' ? incomeCategories : expenseCategories;
    
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.category_id;
        option.textContent = cat.category_name;
        selectElement.appendChild(option);
    });
}

// Load transactions
function loadTransactions() {
    const view = document.getElementById('viewFilter').value;
    const type = document.getElementById('typeFilter').value;
    const category = document.getElementById('categoryFilter').value;
    const payment = document.getElementById('paymentFilter').value;
    const search = document.getElementById('searchInput').value;
    
    let url = `api/get_transactions.php?view=${view}&type=${type}&category=${category}&payment=${payment}&search=${encodeURIComponent(search)}`;
    
    if (view === 'custom') {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        if (startDate && endDate) {
            url += `&start_date=${startDate}&end_date=${endDate}`;
        } else {
            showNotification('Please select both start and end dates', 'error');
            return;
        }
    }
    
    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayTransactions(data.transactions, data.summary);
            } else {
                showNotification('Failed to load transactions', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Error loading transactions', 'error');
        });
}

// Display transactions
function displayTransactions(transactions, summary) {
    const container = document.getElementById('transactionsList');
    
    if (transactions.length === 0) {
        container.innerHTML = '<div class="empty-state">No transactions found</div>';
        return;
    }
    
    let html = `
        <div class="transactions-summary">
            <div class="summary-stats">
                <div class="summary-item income">
                    <span>Total Income:</span>
                    <strong>RM ${summary.total_income.toFixed(2)}</strong>
                </div>
                <div class="summary-item expense">
                    <span>Total Expenses:</span>
                    <strong>RM ${summary.total_expense.toFixed(2)}</strong>
                </div>
                <div class="summary-item balance ${summary.balance >= 0 ? 'positive' : 'negative'}">
                    <span>Balance:</span>
                    <strong>RM ${summary.balance.toFixed(2)}</strong>
                </div>
                <div class="summary-item">
                    <span>Transactions:</span>
                    <strong>${summary.count}</strong>
                </div>
            </div>
        </div>
        <div class="transactions-list">
    `;
    
    // Group by date
    let currentDate = '';
    transactions.forEach(trans => {
        const transDate = new Date(trans.transaction_date).toLocaleDateString('en-MY', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        if (transDate !== currentDate) {
            if (currentDate !== '') {
                html += '</div>';
            }
            html += `<div class="date-group">
                        <h3 class="date-header">${transDate}</h3>`;
            currentDate = transDate;
        }
        
        html += `
            <div class="transaction-item">
                <div class="transaction-category" style="background-color: ${trans.color_code}">
                    ${trans.category_name.charAt(0)}
                </div>
                <div class="transaction-details">
                    <strong>${trans.category_name}</strong>
                    <span class="payment-method">${formatPaymentMethod(trans.payment_method)}</span>
                    ${trans.description ? `<p class="transaction-desc">${trans.description}</p>` : ''}
                </div>
                <div class="transaction-amount ${trans.transaction_type}">
                    ${trans.transaction_type === 'income' ? '+' : '-'}RM ${parseFloat(trans.amount).toFixed(2)}
                </div>
                <div class="action-buttons">
                    <button class="action-btn edit" onclick="editTransaction(${trans.transaction_id})">Edit</button>
                    <button class="action-btn delete" onclick="deleteTransaction(${trans.transaction_id})">Delete</button>
                </div>
            </div>
        `;
    });
    
    html += '</div></div>';
    container.innerHTML = html;
}

// Format payment method
function formatPaymentMethod(method) {
    const methods = {
        'cash': '💵 Cash',
        'e-wallet': '📱 E-Wallet',
        'debit_card': '💳 Debit Card',
        'credit_card': '💳 Credit Card',
        'bank_transfer': '🏦 Bank Transfer'
    };
    return methods[method] || method;
}

// Open transaction modal
function openTransactionModal() {
    document.getElementById('modalTitle').textContent = 'Add Transaction';
    document.getElementById('transactionForm').reset();
    document.getElementById('transactionId').value = '';
    setDefaultDate();
    updateCategoryOptions();
    document.getElementById('transactionModal').style.display = 'block';
}

// Close transaction modal
function closeTransactionModal() {
    document.getElementById('transactionModal').style.display = 'none';
}

// Save transaction
function saveTransaction() {
    const transactionId = document.getElementById('transactionId').value;
    const formData = new FormData();
    
    formData.append('category_id', document.getElementById('category_id').value);
    formData.append('amount', document.getElementById('amount').value);
    formData.append('transaction_type', document.querySelector('input[name="transaction_type"]:checked').value);
    formData.append('payment_method', document.getElementById('payment_method').value);
    formData.append('description', document.getElementById('description').value);
    formData.append('transaction_date', document.getElementById('transaction_date').value);
    
    const url = transactionId ? 'api/update_transaction.php' : 'api/add_transaction.php';
    
    if (transactionId) {
        formData.append('transaction_id', transactionId);
    }
    
    fetch(url, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(data.message, 'success');
            closeTransactionModal();
            loadTransactions();
        } else {
            showNotification(data.message, 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error saving transaction', 'error');
    });
}

// Edit transaction
function editTransaction(id) {
    fetch(`api/get_transactions.php?transaction_id=${id}`)
        .then(response => response.json())
        .then(data => {
            if (data.success && data.transactions.length > 0) {
                const trans = data.transactions[0];
                
                document.getElementById('modalTitle').textContent = 'Edit Transaction';
                document.getElementById('transactionId').value = trans.transaction_id;
                document.getElementById('amount').value = trans.amount;
                document.getElementById('transaction_date').value = trans.transaction_date;
                document.getElementById('payment_method').value = trans.payment_method;
                document.getElementById('description').value = trans.description || '';
                
                // Set transaction type
                document.querySelector(`input[name="transaction_type"][value="${trans.transaction_type}"]`).checked = true;
                updateCategoryOptions();
                
                // Set category after options are updated
                setTimeout(() => {
                    document.getElementById('category_id').value = trans.category_id;
                }, 100);
                
                document.getElementById('transactionModal').style.display = 'block';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Error loading transaction', 'error');
        });
}

// Delete transaction
function deleteTransaction(id) {
    if (!confirm('Are you sure you want to delete this transaction?')) {
        return;
    }
    
    const formData = new FormData();
    formData.append('transaction_id', id);
    
    fetch('api/delete_transaction.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(data.message, 'success');
            loadTransactions();
        } else {
            showNotification(data.message, 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error deleting transaction', 'error');
    });
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('transactionModal');
    if (event.target == modal) {
        closeTransactionModal();
    }
}