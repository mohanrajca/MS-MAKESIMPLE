// ===== Invoice Management System - Main Application =====
// Version 2.0 - Complete System with Admin Restrictions

// ===== Configuration & State =====
const APP_CONFIG = {
    appName: 'Invoice Management System',
    version: '2.0.0',
    storageKeys: {
        users: 'ims_users',
        currentUser: 'ims_current_user',
        settings: 'ims_settings',
        invoices: 'ims_invoices',
        expenses: 'ims_expenses',
        receipts: 'ims_receipts',
        payments: 'ims_payments',
        customers: 'ims_customers',
        products: 'ims_products',
        activityLog: 'ims_activity_log'
    }
};

// Indian States with codes
const INDIAN_STATES = [
    { code: '01', name: 'Jammu & Kashmir' },
    { code: '02', name: 'Himachal Pradesh' },
    { code: '03', name: 'Punjab' },
    { code: '04', name: 'Chandigarh' },
    { code: '05', name: 'Uttarakhand' },
    { code: '06', name: 'Haryana' },
    { code: '07', name: 'Delhi' },
    { code: '08', name: 'Rajasthan' },
    { code: '09', name: 'Uttar Pradesh' },
    { code: '10', name: 'Bihar' },
    { code: '11', name: 'Sikkim' },
    { code: '12', name: 'Arunachal Pradesh' },
    { code: '13', name: 'Nagaland' },
    { code: '14', name: 'Manipur' },
    { code: '15', name: 'Mizoram' },
    { code: '16', name: 'Tripura' },
    { code: '17', name: 'Meghalaya' },
    { code: '18', name: 'Assam' },
    { code: '19', name: 'West Bengal' },
    { code: '20', name: 'Jharkhand' },
    { code: '21', name: 'Odisha' },
    { code: '22', name: 'Chattisgarh' },
    { code: '23', name: 'Madhya Pradesh' },
    { code: '24', name: 'Gujarat' },
    { code: '26', name: 'Dadra & Nagar Haveli and Daman & Diu' },
    { code: '27', name: 'Maharashtra' },
    { code: '29', name: 'Karnataka' },
    { code: '30', name: 'Goa' },
    { code: '31', name: 'Lakshadweep' },
    { code: '32', name: 'Kerala' },
    { code: '33', name: 'Tamil Nadu' },
    { code: '34', name: 'Puducherry' },
    { code: '35', name: 'Andaman & Nicobar Islands' },
    { code: '36', name: 'Telangana' },
    { code: '37', name: 'Andhra Pradesh' },
    { code: '38', name: 'Ladakh' },
    { code: '97', name: 'Other Territory' }
];

// Current preview invoice ID
let currentPreviewInvoiceId = null;

// ===== Utility Functions =====
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount || 0);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function numberToWords(num) {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    if (num === 0) return 'Zero';

    function convertLessThanThousand(n) {
        if (n === 0) return '';
        if (n < 20) return ones[n];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
        return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + convertLessThanThousand(n % 100) : '');
    }

    let rupees = Math.floor(num);
    let paise = Math.round((num - rupees) * 100);
    let result = '';

    if (rupees >= 10000000) {
        result += convertLessThanThousand(Math.floor(rupees / 10000000)) + ' Crore ';
        rupees %= 10000000;
    }
    if (rupees >= 100000) {
        result += convertLessThanThousand(Math.floor(rupees / 100000)) + ' Lakh ';
        rupees %= 100000;
    }
    if (rupees >= 1000) {
        result += convertLessThanThousand(Math.floor(rupees / 1000)) + ' Thousand ';
        rupees %= 1000;
    }
    if (rupees > 0) {
        result += convertLessThanThousand(rupees);
    }

    result = result.trim() + ' Rupees';

    if (paise > 0) {
        result += ' and ' + convertLessThanThousand(paise) + ' Paise';
    }

    return result + ' Only';
}

// ===== Storage Functions =====
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Storage error:', e);
        return false;
    }
}

function getFromStorage(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.error('Storage error:', e);
        return defaultValue;
    }
}

// ===== Toast Notification =====
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const icon = toast.querySelector('i');

    toastMessage.textContent = message;
    toast.className = 'toast ' + type;

    icon.className = 'fas ' + (
        type === 'success' ? 'fa-check-circle' :
        type === 'error' ? 'fa-times-circle' :
        type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'
    );

    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== Activity Logging =====
function logActivity(action, details = '', recordId = null) {
    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);
    const logs = getFromStorage(APP_CONFIG.storageKeys.activityLog, []);

    logs.unshift({
        id: generateId(),
        timestamp: new Date().toISOString(),
        userId: currentUser?.id || 'unknown',
        userName: currentUser?.name || 'Unknown User',
        action: action,
        details: details,
        recordId: recordId
    });

    // Keep only last 1000 logs
    if (logs.length > 1000) logs.length = 1000;

    saveToStorage(APP_CONFIG.storageKeys.activityLog, logs);
}

// ===== Check Admin Rights =====
function isAdmin() {
    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);
    return currentUser && currentUser.role === 'admin';
}

function isManagement() {
    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);
    return currentUser && currentUser.role === 'management';
}

function requireAdmin(action) {
    if (!isAdmin()) {
        showToast(`Only admin can ${action}`, 'error');
        return false;
    }
    return true;
}

// ===== Permission System =====
// Get default permissions based on role
function getDefaultPermissions(role) {
    const allPermissions = {
        invoiceView: true, invoiceCreate: true, invoiceEdit: true, invoiceDelete: true,
        expenseView: true, expenseCreate: true, expenseEdit: true, expenseDelete: true,
        receiptView: true, receiptCreate: true, receiptEdit: true, receiptDelete: true,
        paymentView: true, paymentCreate: true, paymentEdit: true, paymentDelete: true,
        customers: true, products: true, reports: true, activityLog: true, settings: true
    };

    const managementPermissions = {
        invoiceView: true, invoiceCreate: true, invoiceEdit: true, invoiceDelete: false,
        expenseView: true, expenseCreate: true, expenseEdit: true, expenseDelete: false,
        receiptView: true, receiptCreate: true, receiptEdit: true, receiptDelete: false,
        paymentView: true, paymentCreate: true, paymentEdit: true, paymentDelete: false,
        customers: true, products: true, reports: true, activityLog: true, settings: false
    };

    const emptyPermissions = {
        invoiceView: false, invoiceCreate: false, invoiceEdit: false, invoiceDelete: false,
        expenseView: false, expenseCreate: false, expenseEdit: false, expenseDelete: false,
        receiptView: false, receiptCreate: false, receiptEdit: false, receiptDelete: false,
        paymentView: false, paymentCreate: false, paymentEdit: false, paymentDelete: false,
        customers: false, products: false, reports: false, activityLog: false, settings: false
    };

    if (role === 'admin') return allPermissions;
    if (role === 'management') return managementPermissions;
    return emptyPermissions;
}

// Check if current user has a specific permission
function hasPermission(permissionKey) {
    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);
    if (!currentUser) return false;

    // Admin has all permissions
    if (currentUser.role === 'admin') return true;

    // Management has predefined permissions
    if (currentUser.role === 'management') {
        const mgmtPerms = getDefaultPermissions('management');
        return mgmtPerms[permissionKey] || false;
    }

    // User role - check custom permissions
    if (currentUser.permissions) {
        return currentUser.permissions[permissionKey] || false;
    }

    return false;
}

// Check permission and show toast if denied
function checkPermission(permissionKey, actionDescription) {
    if (!hasPermission(permissionKey)) {
        showToast(`You don't have permission to ${actionDescription}`, 'error');
        return false;
    }
    return true;
}

// Permission presets for quick selection
function applyPreset(preset) {
    // Clear all checkboxes first
    const checkboxes = document.querySelectorAll('.permissions-section input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);

    switch (preset) {
        case 'invoice-only':
            document.getElementById('permInvoiceView').checked = true;
            document.getElementById('permInvoiceCreate').checked = true;
            document.getElementById('permCustomers').checked = true;
            document.getElementById('permProducts').checked = true;
            break;
        case 'expense-payment':
            document.getElementById('permExpenseView').checked = true;
            document.getElementById('permExpenseCreate').checked = true;
            document.getElementById('permPaymentView').checked = true;
            document.getElementById('permPaymentCreate').checked = true;
            break;
        case 'receipt-only':
            document.getElementById('permReceiptView').checked = true;
            document.getElementById('permReceiptCreate').checked = true;
            break;
        case 'all-view':
            document.getElementById('permInvoiceView').checked = true;
            document.getElementById('permExpenseView').checked = true;
            document.getElementById('permReceiptView').checked = true;
            document.getElementById('permPaymentView').checked = true;
            document.getElementById('permCustomers').checked = true;
            document.getElementById('permProducts').checked = true;
            document.getElementById('permReports').checked = true;
            break;
        case 'clear':
            // Already cleared above
            break;
    }
}

// Handle role change in user form
function handleRoleChange() {
    const role = document.getElementById('userRole').value;
    const permissionsSection = document.getElementById('permissionsSection');
    const roleDescText = document.getElementById('roleDescText');

    if (role === 'admin') {
        permissionsSection.classList.add('hidden');
        roleDescText.textContent = 'Admin: Full access to all features including edit, delete, and user management';
        document.getElementById('roleDescription').style.background = '#dcfce7';
        document.getElementById('roleDescription').style.borderColor = '#86efac';
        document.getElementById('roleDescription').style.color = '#166534';
    } else if (role === 'management') {
        permissionsSection.classList.add('hidden');
        roleDescText.textContent = 'Management: All features with edit rights, but NO delete permission. Cannot manage users.';
        document.getElementById('roleDescription').style.background = '#fef3c7';
        document.getElementById('roleDescription').style.borderColor = '#fcd34d';
        document.getElementById('roleDescription').style.color = '#92400e';
    } else {
        permissionsSection.classList.remove('hidden');
        roleDescText.textContent = 'User: Custom permissions based on checkboxes below';
        document.getElementById('roleDescription').style.background = '#e0f2fe';
        document.getElementById('roleDescription').style.borderColor = '#7dd3fc';
        document.getElementById('roleDescription').style.color = '#0369a1';
    }
}

// Update permission dependencies (e.g., can't create without view)
function updatePermissionDependencies(module) {
    const viewCheckbox = document.getElementById(`perm${module.charAt(0).toUpperCase() + module.slice(1)}View`);
    const createCheckbox = document.getElementById(`perm${module.charAt(0).toUpperCase() + module.slice(1)}Create`);
    const editCheckbox = document.getElementById(`perm${module.charAt(0).toUpperCase() + module.slice(1)}Edit`);
    const deleteCheckbox = document.getElementById(`perm${module.charAt(0).toUpperCase() + module.slice(1)}Delete`);

    if (!viewCheckbox.checked) {
        if (createCheckbox) createCheckbox.checked = false;
        if (editCheckbox) editCheckbox.checked = false;
        if (deleteCheckbox) deleteCheckbox.checked = false;
    }
}

// Update sidebar navigation based on permissions
function updateNavigationByPermissions() {
    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);
    if (!currentUser) return;

    // Admin sees everything
    if (currentUser.role === 'admin') {
        document.querySelectorAll('.nav-item[class*="perm-"]').forEach(el => el.classList.add('visible'));
        document.querySelectorAll('.admin-only').forEach(el => el.classList.add('visible'));
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) settingsBtn.style.display = '';
        return;
    }

    // Management sees everything except user management, and no settings
    if (currentUser.role === 'management') {
        document.querySelectorAll('.nav-item[class*="perm-"]').forEach(el => el.classList.add('visible'));
        document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('visible'));
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) settingsBtn.style.display = 'none';
        return;
    }

    // User role - check individual permissions
    const permissions = currentUser.permissions || {};

    // Invoices
    const canSeeInvoices = permissions.invoiceView || false;
    document.querySelector('.perm-invoices')?.classList.toggle('visible', canSeeInvoices);
    document.querySelector('.perm-invoices-create')?.classList.toggle('visible', canSeeInvoices && permissions.invoiceCreate);

    // Expenses
    const canSeeExpenses = permissions.expenseView || false;
    document.querySelector('.perm-expenses')?.classList.toggle('visible', canSeeExpenses);

    // Receipts
    const canSeeReceipts = permissions.receiptView || false;
    document.querySelector('.perm-receipts')?.classList.toggle('visible', canSeeReceipts);

    // Payments
    const canSeePayments = permissions.paymentView || false;
    document.querySelector('.perm-payments')?.classList.toggle('visible', canSeePayments);

    // Customers & Products
    document.querySelector('.perm-customers')?.classList.toggle('visible', permissions.customers || false);
    document.querySelector('.perm-products')?.classList.toggle('visible', permissions.products || false);

    // Reports & Activity Log
    document.querySelector('.perm-reports')?.classList.toggle('visible', permissions.reports || false);
    document.querySelector('.perm-activity-log')?.classList.toggle('visible', permissions.activityLog || false);

    // Settings button in top bar
    const settingsBtn = document.getElementById('settingsBtn');
    if (settingsBtn) {
        settingsBtn.style.display = permissions.settings ? '' : 'none';
    }

    // Admin-only items
    document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('visible'));

    // Hide empty nav sections
    updateNavSectionVisibility();
}

// Hide nav sections where all items are hidden
function updateNavSectionVisibility() {
    document.querySelectorAll('.nav-section').forEach(section => {
        const visibleItems = section.querySelectorAll('.nav-item.visible');
        const hasTitle = section.querySelector('.nav-section-title');

        // If section has a title but no visible items, hide it
        if (hasTitle && visibleItems.length === 0) {
            section.classList.add('hidden-section');
        } else {
            section.classList.remove('hidden-section');
        }
    });
}

// Get permissions from form checkboxes
function getPermissionsFromForm() {
    return {
        invoiceView: document.getElementById('permInvoiceView').checked,
        invoiceCreate: document.getElementById('permInvoiceCreate').checked,
        invoiceEdit: document.getElementById('permInvoiceEdit').checked,
        invoiceDelete: document.getElementById('permInvoiceDelete').checked,
        expenseView: document.getElementById('permExpenseView').checked,
        expenseCreate: document.getElementById('permExpenseCreate').checked,
        expenseEdit: document.getElementById('permExpenseEdit').checked,
        expenseDelete: document.getElementById('permExpenseDelete').checked,
        receiptView: document.getElementById('permReceiptView').checked,
        receiptCreate: document.getElementById('permReceiptCreate').checked,
        receiptEdit: document.getElementById('permReceiptEdit').checked,
        receiptDelete: document.getElementById('permReceiptDelete').checked,
        paymentView: document.getElementById('permPaymentView').checked,
        paymentCreate: document.getElementById('permPaymentCreate').checked,
        paymentEdit: document.getElementById('permPaymentEdit').checked,
        paymentDelete: document.getElementById('permPaymentDelete').checked,
        customers: document.getElementById('permCustomers').checked,
        products: document.getElementById('permProducts').checked,
        reports: document.getElementById('permReports').checked,
        activityLog: document.getElementById('permActivityLog').checked,
        settings: document.getElementById('permSettings').checked
    };
}

// Set form checkboxes from permissions object
function setPermissionsInForm(permissions) {
    if (!permissions) {
        // Clear all
        document.querySelectorAll('.permissions-section input[type="checkbox"]').forEach(cb => cb.checked = false);
        return;
    }

    document.getElementById('permInvoiceView').checked = permissions.invoiceView || false;
    document.getElementById('permInvoiceCreate').checked = permissions.invoiceCreate || false;
    document.getElementById('permInvoiceEdit').checked = permissions.invoiceEdit || false;
    document.getElementById('permInvoiceDelete').checked = permissions.invoiceDelete || false;
    document.getElementById('permExpenseView').checked = permissions.expenseView || false;
    document.getElementById('permExpenseCreate').checked = permissions.expenseCreate || false;
    document.getElementById('permExpenseEdit').checked = permissions.expenseEdit || false;
    document.getElementById('permExpenseDelete').checked = permissions.expenseDelete || false;
    document.getElementById('permReceiptView').checked = permissions.receiptView || false;
    document.getElementById('permReceiptCreate').checked = permissions.receiptCreate || false;
    document.getElementById('permReceiptEdit').checked = permissions.receiptEdit || false;
    document.getElementById('permReceiptDelete').checked = permissions.receiptDelete || false;
    document.getElementById('permPaymentView').checked = permissions.paymentView || false;
    document.getElementById('permPaymentCreate').checked = permissions.paymentCreate || false;
    document.getElementById('permPaymentEdit').checked = permissions.paymentEdit || false;
    document.getElementById('permPaymentDelete').checked = permissions.paymentDelete || false;
    document.getElementById('permCustomers').checked = permissions.customers || false;
    document.getElementById('permProducts').checked = permissions.products || false;
    document.getElementById('permReports').checked = permissions.reports || false;
    document.getElementById('permActivityLog').checked = permissions.activityLog || false;
    document.getElementById('permSettings').checked = permissions.settings || false;
}

// ===== Google Sheets Sync =====
async function syncToGoogleSheets(sheetName, data) {
    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    if (!settings.googleScriptUrl || !settings.googleSheetId) {
        console.log('Google Sheets not configured');
        return false;
    }

    const actionMap = {
        'Invoices': 'syncInvoice',
        'Expenses': 'syncExpense',
        'Receipts': 'syncReceipt',
        'Payments': 'syncPayment',
        'Customers': 'syncCustomer',
        'Products': 'syncProduct',
        'Users': 'syncUser',
        'ActivityLog': 'logActivity'
    };

    try {
        const payload = {
            action: actionMap[sheetName] || 'syncInvoice',
            sheetId: settings.googleSheetId,
            data: data
        };

        const response = await fetch(settings.googleScriptUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify(payload),
            redirect: 'follow'
        });

        if (response.ok) {
            const result = await response.json();
            console.log('Sync to Google Sheets:', result);
            return true;
        } else {
            console.error('Google Sheets sync failed:', response.status);
            return false;
        }
    } catch (error) {
        console.error('Google Sheets sync error:', error);
        return false;
    }
}

// Test Google Sheets Connection
async function testGoogleConnection() {
    const scriptUrl = document.getElementById('googleScriptUrl').value;
    const sheetId = document.getElementById('googleSheetId').value;
    const statusDiv = document.getElementById('connectionStatus');

    if (!scriptUrl || !sheetId) {
        statusDiv.style.display = 'block';
        statusDiv.style.background = '#fff3cd';
        statusDiv.style.color = '#856404';
        statusDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Please enter both Script URL and Sheet ID';
        return;
    }

    statusDiv.style.display = 'block';
    statusDiv.style.background = '#d1ecf1';
    statusDiv.style.color = '#0c5460';
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing connection...';

    try {
        const response = await fetch(scriptUrl, {
            method: 'GET',
            redirect: 'follow'
        });

        if (response.ok) {
            const result = await response.json();
            if (result.status === 'OK') {
                statusDiv.style.background = '#d4edda';
                statusDiv.style.color = '#155724';
                statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> Connection successful! API is running.';
            } else {
                statusDiv.style.background = '#d4edda';
                statusDiv.style.color = '#155724';
                statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> Connection successful!';
            }
        } else {
            statusDiv.style.background = '#f8d7da';
            statusDiv.style.color = '#721c24';
            statusDiv.innerHTML = '<i class="fas fa-times-circle"></i> Connection failed: HTTP ' + response.status;
        }
    } catch (error) {
        statusDiv.style.background = '#f8d7da';
        statusDiv.style.color = '#721c24';
        statusDiv.innerHTML = '<i class="fas fa-times-circle"></i> Connection error: ' + error.message;
    }
}

// Sync All Data to Google Sheets
async function syncAllToGoogleSheets() {
    const scriptUrl = document.getElementById('googleScriptUrl').value;
    const sheetId = document.getElementById('googleSheetId').value;
    const statusDiv = document.getElementById('connectionStatus');

    if (!scriptUrl || !sheetId) {
        showToast('Please configure Google Sheets settings first', 'warning');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});
    settings.googleScriptUrl = scriptUrl;
    settings.googleSheetId = sheetId;
    saveToStorage(APP_CONFIG.storageKeys.settings, settings);

    statusDiv.style.display = 'block';
    statusDiv.style.background = '#d1ecf1';
    statusDiv.style.color = '#0c5460';
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Syncing all data...';

    let syncCount = 0;
    let errorCount = 0;

    // Sync all data types
    const dataTypes = [
        { key: APP_CONFIG.storageKeys.invoices, sheet: 'Invoices' },
        { key: APP_CONFIG.storageKeys.expenses, sheet: 'Expenses' },
        { key: APP_CONFIG.storageKeys.receipts, sheet: 'Receipts' },
        { key: APP_CONFIG.storageKeys.payments, sheet: 'Payments' },
        { key: APP_CONFIG.storageKeys.customers, sheet: 'Customers' },
        { key: APP_CONFIG.storageKeys.products, sheet: 'Products' }
    ];

    for (const dt of dataTypes) {
        const items = getFromStorage(dt.key, []);
        for (const item of items) {
            if (await syncToGoogleSheets(dt.sheet, item)) syncCount++;
            else errorCount++;
        }
    }

    if (errorCount === 0) {
        statusDiv.style.background = '#d4edda';
        statusDiv.style.color = '#155724';
        statusDiv.innerHTML = `<i class="fas fa-check-circle"></i> Sync complete! ${syncCount} records synced.`;
        showToast(`Synced ${syncCount} records to Google Sheets`, 'success');
    } else {
        statusDiv.style.background = '#fff3cd';
        statusDiv.style.color = '#856404';
        statusDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Partial sync: ${syncCount} succeeded, ${errorCount} failed`;
        showToast(`Sync partial: ${syncCount} succeeded, ${errorCount} failed`, 'warning');
    }
}

// ===== User Authentication =====
function initializeDefaultUser() {
    const users = getFromStorage(APP_CONFIG.storageKeys.users, []);

    if (users.length === 0) {
        const defaultAdmin = {
            id: generateId(),
            name: 'Administrator',
            username: 'admin',
            email: 'admin@company.com',
            password: 'admin123',
            role: 'admin',
            status: 'active',
            createdAt: new Date().toISOString(),
            lastLogin: null
        };
        users.push(defaultAdmin);
        saveToStorage(APP_CONFIG.storageKeys.users, users);
    }
}

function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    const users = getFromStorage(APP_CONFIG.storageKeys.users, []);
    const user = users.find(u => u.username === username && u.password === password && u.status === 'active');

    if (user) {
        user.lastLogin = new Date().toISOString();
        saveToStorage(APP_CONFIG.storageKeys.users, users);
        saveToStorage(APP_CONFIG.storageKeys.currentUser, user);
        logActivity('LOGIN', `User ${user.name} logged in`);
        showToast('Login successful!', 'success');
        showMainApp();
    } else {
        showToast('Invalid credentials or inactive account', 'error');
    }
}

function handleRegister(event) {
    event.preventDefault();

    const name = document.getElementById('regName').value;
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;

    if (password !== confirmPassword) {
        showToast('Passwords do not match!', 'error');
        return;
    }

    const users = getFromStorage(APP_CONFIG.storageKeys.users, []);

    if (users.find(u => u.username === username)) {
        showToast('Username already exists!', 'error');
        return;
    }

    if (users.find(u => u.email === email)) {
        showToast('Email already registered!', 'error');
        return;
    }

    const newUser = {
        id: generateId(),
        name: name,
        username: username,
        email: email,
        password: password,
        role: 'user', // New registrations are always users
        status: 'active',
        createdAt: new Date().toISOString(),
        lastLogin: null
    };

    users.push(newUser);
    saveToStorage(APP_CONFIG.storageKeys.users, users);
    logActivity('USER_REGISTER', `New user ${name} registered`);
    showToast('Registration successful! Please login.', 'success');
    showLogin();
}

function logout() {
    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);
    if (currentUser) {
        logActivity('LOGOUT', `User ${currentUser.name} logged out`);
    }
    localStorage.removeItem(APP_CONFIG.storageKeys.currentUser);
    showToast('Logged out successfully', 'success');
    showAuthScreen();
}

// ===== UI Navigation =====
function showAuthScreen() {
    document.getElementById('splashScreen').classList.add('hidden');
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('registerScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.add('hidden');
}

function showLogin() {
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('registerScreen').classList.add('hidden');
}

function showRegister() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('registerScreen').classList.remove('hidden');
}

function showMainApp() {
    document.getElementById('splashScreen').classList.add('hidden');
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('registerScreen').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');

    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);
    if (currentUser) {
        document.getElementById('currentUserName').textContent = currentUser.name;
        document.getElementById('currentUserRole').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);

        // Update navigation based on user permissions
        updateNavigationByPermissions();
    }

    loadDashboard();
}

function navigateTo(page) {
    // Check permissions before navigating
    const permissionMap = {
        'invoices': 'invoiceView',
        'create-invoice': 'invoiceCreate',
        'expenses': 'expenseView',
        'receipts': 'receiptView',
        'payments': 'paymentView',
        'customers': 'customers',
        'products': 'products',
        'reports': 'reports',
        'activity-log': 'activityLog',
        'user-management': null // Special handling for admin
    };

    // Check permission (dashboard is always accessible)
    if (page !== 'dashboard') {
        if (page === 'user-management') {
            if (!isAdmin()) {
                showToast('Access denied. Admin only.', 'error');
                return;
            }
        } else if (permissionMap[page]) {
            if (!hasPermission(permissionMap[page])) {
                showToast('Access denied. You don\'t have permission to access this section.', 'error');
                return;
            }
        }
    }

    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === page) {
            item.classList.add('active');
        }
    });

    // Update page title
    const titles = {
        'dashboard': 'Dashboard',
        'invoices': 'Invoices',
        'create-invoice': 'Create Invoice',
        'expenses': 'Expenses',
        'receipts': 'Receipts',
        'payments': 'Payments',
        'customers': 'Customers',
        'products': 'Products & Services',
        'reports': 'Reports',
        'activity-log': 'Activity Log',
        'user-management': 'User Management'
    };
    document.getElementById('pageTitle').textContent = titles[page] || page;

    // Show/hide pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    const pageMap = {
        'dashboard': 'dashboardPage',
        'invoices': 'invoicesPage',
        'create-invoice': 'createInvoicePage',
        'expenses': 'expensesPage',
        'receipts': 'receiptsPage',
        'payments': 'paymentsPage',
        'customers': 'customersPage',
        'products': 'productsPage',
        'reports': 'reportsPage',
        'activity-log': 'activityLogPage',
        'user-management': 'userManagementPage'
    };

    const pageElement = document.getElementById(pageMap[page]);
    if (pageElement) {
        pageElement.classList.add('active');
    }

    // Load page data
    switch (page) {
        case 'dashboard': loadDashboard(); break;
        case 'invoices': loadInvoices(); break;
        case 'create-invoice': initInvoiceForm(); break;
        case 'expenses': loadExpenses(); break;
        case 'receipts': loadReceipts(); break;
        case 'payments': loadPayments(); break;
        case 'customers': loadCustomers(); break;
        case 'products': loadProducts(); break;
        case 'activity-log': loadActivityLog(); break;
        case 'user-management': loadUsers(); break;
    }

    // Close sidebar on mobile
    document.querySelector('.sidebar').classList.remove('open');
}

function toggleSidebar() {
    document.querySelector('.sidebar').classList.toggle('open');
}

// ===== Settings =====
function openSettings() {
    if (!hasPermission('settings')) {
        showToast('You don\'t have permission to access settings', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    document.getElementById('googleScriptUrl').value = settings.googleScriptUrl || '';
    document.getElementById('googleSheetId').value = settings.googleSheetId || '';
    document.getElementById('businessName').value = settings.businessName || '';
    document.getElementById('businessGstin').value = settings.businessGstin || '';
    document.getElementById('businessAddress').value = settings.businessAddress || '';
    document.getElementById('businessPhone').value = settings.businessPhone || '';
    document.getElementById('businessEmail').value = settings.businessEmail || '';
    document.getElementById('bankDetails').value = settings.bankDetails || '';
    document.getElementById('invoicePrefix').value = settings.invoicePrefix || 'INV/';
    document.getElementById('nextInvoiceNumber').value = settings.nextInvoiceNumber || 1;

    // Populate state dropdown
    const stateSelect = document.getElementById('businessState');
    stateSelect.innerHTML = '<option value="">Select State</option>';
    INDIAN_STATES.forEach(state => {
        stateSelect.innerHTML += `<option value="${state.name}" data-code="${state.code}">${state.name}</option>`;
    });
    stateSelect.value = settings.businessState || '';
    document.getElementById('businessStateCode').value = settings.businessStateCode || '';

    stateSelect.addEventListener('change', function () {
        const selectedOption = this.options[this.selectedIndex];
        document.getElementById('businessStateCode').value = selectedOption.dataset.code || '';
    });

    document.getElementById('settingsModal').classList.add('active');
    showSettingsTab('business');
}

function closeSettings() {
    document.getElementById('settingsModal').classList.remove('active');
}

function showSettingsTab(tab) {
    document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.settings-panel').forEach(p => p.classList.remove('active'));

    document.querySelector(`.settings-tab[onclick*="${tab}"]`).classList.add('active');
    document.getElementById(tab + 'Settings').classList.add('active');
}

function saveSettings() {
    const settings = {
        googleScriptUrl: document.getElementById('googleScriptUrl').value.trim(),
        googleSheetId: document.getElementById('googleSheetId').value.trim(),
        businessName: document.getElementById('businessName').value.trim(),
        businessGstin: document.getElementById('businessGstin').value.trim().toUpperCase(),
        businessAddress: document.getElementById('businessAddress').value.trim(),
        businessState: document.getElementById('businessState').value,
        businessStateCode: document.getElementById('businessStateCode').value,
        businessPhone: document.getElementById('businessPhone').value.trim(),
        businessEmail: document.getElementById('businessEmail').value.trim(),
        bankDetails: document.getElementById('bankDetails').value.trim(),
        invoicePrefix: document.getElementById('invoicePrefix').value.trim() || 'INV/',
        nextInvoiceNumber: parseInt(document.getElementById('nextInvoiceNumber').value) || 1
    };

    saveToStorage(APP_CONFIG.storageKeys.settings, settings);
    logActivity('SETTINGS_UPDATE', 'Business settings updated');
    showToast('Settings saved successfully!', 'success');
    closeSettings();
}

// ===== Dashboard =====
function loadDashboard() {
    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);

    // Calculate totals
    const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
    const totalExpense = expenses.reduce((sum, exp) => sum + (exp.total || 0), 0);
    const totalCgst = invoices.reduce((sum, inv) => sum + (inv.cgstAmount || 0), 0);
    const totalSgst = invoices.reduce((sum, inv) => sum + (inv.sgstAmount || 0), 0);
    const totalIgst = invoices.reduce((sum, inv) => sum + (inv.igstAmount || 0), 0);

    // Update stats
    document.getElementById('totalInvoices').textContent = invoices.length;
    document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('totalExpenses').textContent = formatCurrency(totalExpense);
    document.getElementById('totalCustomers').textContent = customers.length;

    // Update GST summary
    document.getElementById('totalCgst').textContent = formatCurrency(totalCgst);
    document.getElementById('totalSgst').textContent = formatCurrency(totalSgst);
    document.getElementById('totalIgst').textContent = formatCurrency(totalIgst);
    document.getElementById('totalGst').textContent = formatCurrency(totalCgst + totalSgst + totalIgst);

    // Recent invoices
    const recentInvoices = invoices.slice(0, 5);
    const tbody = document.getElementById('recentInvoicesTable');

    if (recentInvoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No invoices yet</td></tr>';
    } else {
        tbody.innerHTML = recentInvoices.map(inv => `
            <tr>
                <td>${inv.invoiceNumber}</td>
                <td>${inv.customerName}</td>
                <td><span class="badge badge-${inv.invoiceType.toLowerCase()}">${inv.invoiceType}</span></td>
                <td>${formatCurrency(inv.grandTotal)}</td>
                <td>${formatDate(inv.invoiceDate)}</td>
            </tr>
        `).join('');
    }
}

// ===== Invoices =====
function loadInvoices() {
    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const tbody = document.getElementById('invoicesTableBody');
    const canEdit = hasPermission('invoiceEdit');
    const canDelete = hasPermission('invoiceDelete');

    if (invoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="no-data">No invoices found</td></tr>';
        return;
    }

    tbody.innerHTML = invoices.map(inv => `
        <tr>
            <td><input type="checkbox" class="invoice-checkbox" value="${inv.id}"></td>
            <td>${inv.invoiceNumber}</td>
            <td><span class="badge badge-${inv.invoiceType.toLowerCase()}">${inv.invoiceType}</span></td>
            <td>${inv.customerName}</td>
            <td>${inv.customerGstin || '-'}</td>
            <td>${formatDate(inv.invoiceDate)}</td>
            <td>${formatCurrency(inv.taxableAmount)}</td>
            <td>${formatCurrency((inv.cgstAmount || 0) + (inv.sgstAmount || 0) + (inv.igstAmount || 0))}</td>
            <td>${formatCurrency(inv.grandTotal)}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewInvoice('${inv.id}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${canEdit ? `
                    <button class="action-btn edit" onclick="editInvoice('${inv.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    <button class="action-btn pdf" onclick="downloadInvoicePdf('${inv.id}')" title="PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                    <button class="action-btn whatsapp" onclick="shareInvoiceWhatsApp('${inv.id}')" title="WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </button>
                    ${canDelete ? `
                    <button class="action-btn delete" onclick="deleteInvoice('${inv.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function filterInvoices() {
    const type = document.getElementById('invoiceTypeFilter').value;
    const dateFrom = document.getElementById('invoiceDateFrom').value;
    const dateTo = document.getElementById('invoiceDateTo').value;

    let invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);

    if (type) {
        invoices = invoices.filter(inv => inv.invoiceType === type);
    }
    if (dateFrom) {
        invoices = invoices.filter(inv => inv.invoiceDate >= dateFrom);
    }
    if (dateTo) {
        invoices = invoices.filter(inv => inv.invoiceDate <= dateTo);
    }

    const tbody = document.getElementById('invoicesTableBody');
    const canEdit = hasPermission('invoiceEdit');
    const canDelete = hasPermission('invoiceDelete');

    if (invoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="no-data">No invoices match the filter criteria</td></tr>';
        return;
    }

    tbody.innerHTML = invoices.map(inv => `
        <tr>
            <td><input type="checkbox" class="invoice-checkbox" value="${inv.id}"></td>
            <td>${inv.invoiceNumber}</td>
            <td><span class="badge badge-${inv.invoiceType.toLowerCase()}">${inv.invoiceType}</span></td>
            <td>${inv.customerName}</td>
            <td>${inv.customerGstin || '-'}</td>
            <td>${formatDate(inv.invoiceDate)}</td>
            <td>${formatCurrency(inv.taxableAmount)}</td>
            <td>${formatCurrency((inv.cgstAmount || 0) + (inv.sgstAmount || 0) + (inv.igstAmount || 0))}</td>
            <td>${formatCurrency(inv.grandTotal)}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewInvoice('${inv.id}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${canEdit ? `
                    <button class="action-btn edit" onclick="editInvoice('${inv.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    <button class="action-btn pdf" onclick="downloadInvoicePdf('${inv.id}')" title="PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                    <button class="action-btn whatsapp" onclick="shareInvoiceWhatsApp('${inv.id}')" title="WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </button>
                    ${canDelete ? `
                    <button class="action-btn delete" onclick="deleteInvoice('${inv.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

// ===== Invoice Form =====
function initInvoiceForm() {
    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    // Set invoice number
    const prefix = settings.invoicePrefix || 'INV/';
    const nextNum = settings.nextInvoiceNumber || 1;
    document.getElementById('invoiceNumber').value = prefix + String(nextNum).padStart(4, '0');

    // Set current date
    document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];

    // Due date (30 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    document.getElementById('dueDate').value = dueDate.toISOString().split('T')[0];

    // Populate state dropdowns
    populateStateDropdown('customerState');

    // Populate customer dropdown
    populateCustomerDropdown();

    // Clear items and add first row
    document.getElementById('itemsTableBody').innerHTML = '';
    addItemRow();

    // Clear edit mode
    document.getElementById('editInvoiceId').value = '';

    // Reset type buttons
    selectInvoiceType('B2B');
}

function populateStateDropdown(elementId) {
    const select = document.getElementById(elementId);
    select.innerHTML = '<option value="">Select State</option>';
    INDIAN_STATES.forEach(state => {
        select.innerHTML += `<option value="${state.name}" data-code="${state.code}">${state.name}</option>`;
    });
}

function populateCustomerDropdown() {
    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);
    const select = document.getElementById('customerSelect');
    select.innerHTML = '<option value="">-- Select or Add New --</option>';
    customers.forEach(cust => {
        select.innerHTML += `<option value="${cust.id}">${cust.name} ${cust.gstin ? '(' + cust.gstin + ')' : ''}</option>`;
    });
}

function loadCustomerDetails() {
    const customerId = document.getElementById('customerSelect').value;
    if (!customerId) {
        clearCustomerFields();
        return;
    }

    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);
    const customer = customers.find(c => c.id === customerId);

    if (customer) {
        document.getElementById('customerName').value = customer.name || '';
        document.getElementById('customerGstin').value = customer.gstin || '';
        document.getElementById('customerAddress').value = customer.address || '';
        document.getElementById('customerState').value = customer.state || '';
        document.getElementById('customerPhone').value = customer.phone || '';
        updateStateCode('customer');
    }
}

function clearCustomerFields() {
    document.getElementById('customerName').value = '';
    document.getElementById('customerGstin').value = '';
    document.getElementById('customerAddress').value = '';
    document.getElementById('customerState').value = '';
    document.getElementById('customerStateCode').value = '';
    document.getElementById('customerPhone').value = '';
}

function updateStateCode(prefix) {
    const stateSelect = document.getElementById(prefix + 'State');
    const stateCodeInput = document.getElementById(prefix + 'StateCode');
    const selectedOption = stateSelect.options[stateSelect.selectedIndex];
    stateCodeInput.value = selectedOption.dataset.code || '';
    calculateTotals();
}

function selectInvoiceType(type) {
    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.type === type) {
            btn.classList.add('active');
        }
    });

    document.getElementById('invoiceType').value = type;

    // Show/hide B2B specific fields (GSTIN)
    document.querySelectorAll('.b2b-field').forEach(el => {
        el.classList.toggle('hidden', type === 'B2CS');
    });
}

function addItemRow() {
    const tbody = document.getElementById('itemsTableBody');
    const rowIndex = tbody.children.length;
    const products = getFromStorage(APP_CONFIG.storageKeys.products, []);

    const productOptions = products.map(p =>
        `<option value="${p.id}" data-hsn="${p.hsn || ''}" data-rate="${p.rate}" data-gst="${p.gstRate}" data-unit="${p.unit}">${p.name}</option>`
    ).join('');

    const row = document.createElement('tr');
    row.innerHTML = `
        <td><input type="text" class="item-hsn" placeholder="HSN/SAC"></td>
        <td>
            <select class="item-product" onchange="loadProductDetails(this, ${rowIndex})">
                <option value="">Select or type</option>
                ${productOptions}
            </select>
            <input type="text" class="item-desc" placeholder="Description" style="margin-top: 5px;">
        </td>
        <td><input type="number" class="item-qty" value="1" min="1" step="1" onchange="calculateRowTotal(${rowIndex})"></td>
        <td>
            <select class="item-unit">
                <option value="NOS">Nos</option>
                <option value="PCS">Pcs</option>
                <option value="KGS">Kgs</option>
                <option value="MTR">Mtr</option>
                <option value="LTR">Ltr</option>
                <option value="HRS">Hrs</option>
                <option value="BOX">Box</option>
                <option value="SET">Set</option>
            </select>
        </td>
        <td><input type="number" class="item-rate" value="0" min="0" step="0.01" onchange="calculateRowTotal(${rowIndex})"></td>
        <td><input type="number" class="item-discount" value="0" min="0" step="0.01" onchange="calculateRowTotal(${rowIndex})"></td>
        <td><input type="number" class="item-taxable" value="0" readonly></td>
        <td>
            <select class="item-gst" onchange="calculateRowTotal(${rowIndex})">
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18" selected>18%</option>
                <option value="28">28%</option>
            </select>
        </td>
        <td><input type="number" class="item-gstamt" value="0" readonly></td>
        <td><input type="number" class="item-total" value="0" readonly></td>
        <td><button type="button" class="remove-row" onclick="removeItemRow(this)"><i class="fas fa-times"></i></button></td>
    `;

    tbody.appendChild(row);
}

function loadProductDetails(select, rowIndex) {
    const selectedOption = select.options[select.selectedIndex];
    const row = select.closest('tr');

    if (selectedOption.value) {
        row.querySelector('.item-hsn').value = selectedOption.dataset.hsn || '';
        row.querySelector('.item-desc').value = selectedOption.text;
        row.querySelector('.item-rate').value = selectedOption.dataset.rate || 0;
        row.querySelector('.item-gst').value = selectedOption.dataset.gst || 18;
        row.querySelector('.item-unit').value = selectedOption.dataset.unit || 'NOS';
        calculateRowTotal(rowIndex);
    }
}

function removeItemRow(button) {
    const tbody = document.getElementById('itemsTableBody');
    if (tbody.children.length > 1) {
        button.closest('tr').remove();
        // Recalculate row indices
        Array.from(tbody.children).forEach((row, index) => {
            row.querySelector('.item-qty').setAttribute('onchange', `calculateRowTotal(${index})`);
            row.querySelector('.item-rate').setAttribute('onchange', `calculateRowTotal(${index})`);
            row.querySelector('.item-discount').setAttribute('onchange', `calculateRowTotal(${index})`);
            row.querySelector('.item-gst').setAttribute('onchange', `calculateRowTotal(${index})`);
            row.querySelector('.item-product').setAttribute('onchange', `loadProductDetails(this, ${index})`);
        });
        calculateTotals();
    } else {
        showToast('At least one item is required', 'warning');
    }
}

function calculateRowTotal(rowIndex) {
    const tbody = document.getElementById('itemsTableBody');
    const row = tbody.children[rowIndex];

    if (!row) return;

    const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
    const rate = parseFloat(row.querySelector('.item-rate').value) || 0;
    const discount = parseFloat(row.querySelector('.item-discount').value) || 0;
    const gstRate = parseFloat(row.querySelector('.item-gst').value) || 0;

    const subtotal = qty * rate;
    const taxable = subtotal - discount;
    const gstAmt = (taxable * gstRate) / 100;
    const total = taxable + gstAmt;

    row.querySelector('.item-taxable').value = taxable.toFixed(2);
    row.querySelector('.item-gstamt').value = gstAmt.toFixed(2);
    row.querySelector('.item-total').value = total.toFixed(2);

    calculateTotals();
}

function calculateTotals() {
    const tbody = document.getElementById('itemsTableBody');
    const rows = tbody.children;

    let subtotal = 0;
    let totalDiscount = 0;
    let taxableAmount = 0;
    let totalGst = 0;

    for (let row of rows) {
        const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
        const rate = parseFloat(row.querySelector('.item-rate').value) || 0;
        const discount = parseFloat(row.querySelector('.item-discount').value) || 0;
        const gstAmt = parseFloat(row.querySelector('.item-gstamt').value) || 0;

        subtotal += qty * rate;
        totalDiscount += discount;
        taxableAmount += parseFloat(row.querySelector('.item-taxable').value) || 0;
        totalGst += gstAmt;
    }

    // Determine IGST vs CGST+SGST based on state
    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});
    const businessState = settings.businessState;
    const customerState = document.getElementById('customerState').value;

    const isInterState = businessState && customerState && businessState !== customerState;

    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('totalDiscount').textContent = formatCurrency(totalDiscount);
    document.getElementById('taxableAmount').textContent = formatCurrency(taxableAmount);

    if (isInterState) {
        document.getElementById('cgstRow').style.display = 'none';
        document.getElementById('sgstRow').style.display = 'none';
        document.getElementById('igstRow').style.display = 'flex';
        document.getElementById('cgstAmount').textContent = formatCurrency(0);
        document.getElementById('sgstAmount').textContent = formatCurrency(0);
        document.getElementById('igstAmount').textContent = formatCurrency(totalGst);
    } else {
        document.getElementById('cgstRow').style.display = 'flex';
        document.getElementById('sgstRow').style.display = 'flex';
        document.getElementById('igstRow').style.display = 'none';
        document.getElementById('cgstAmount').textContent = formatCurrency(totalGst / 2);
        document.getElementById('sgstAmount').textContent = formatCurrency(totalGst / 2);
        document.getElementById('igstAmount').textContent = formatCurrency(0);
    }

    document.getElementById('grandTotal').textContent = formatCurrency(taxableAmount + totalGst);
}

function saveInvoice(event) {
    event.preventDefault();

    const tbody = document.getElementById('itemsTableBody');
    const items = [];

    for (let row of tbody.children) {
        items.push({
            hsn: row.querySelector('.item-hsn').value,
            description: row.querySelector('.item-desc').value,
            quantity: parseFloat(row.querySelector('.item-qty').value) || 0,
            unit: row.querySelector('.item-unit').value,
            rate: parseFloat(row.querySelector('.item-rate').value) || 0,
            discount: parseFloat(row.querySelector('.item-discount').value) || 0,
            taxable: parseFloat(row.querySelector('.item-taxable').value) || 0,
            gstRate: parseFloat(row.querySelector('.item-gst').value) || 0,
            gstAmount: parseFloat(row.querySelector('.item-gstamt').value) || 0,
            total: parseFloat(row.querySelector('.item-total').value) || 0
        });
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});
    const businessState = settings.businessState;
    const customerState = document.getElementById('customerState').value;
    const isInterState = businessState && customerState && businessState !== customerState;

    const taxableAmount = items.reduce((sum, item) => sum + item.taxable, 0);
    const totalGst = items.reduce((sum, item) => sum + item.gstAmount, 0);

    const invoice = {
        id: document.getElementById('editInvoiceId').value || generateId(),
        invoiceNumber: document.getElementById('invoiceNumber').value,
        invoiceDate: document.getElementById('invoiceDate').value,
        dueDate: document.getElementById('dueDate').value,
        invoiceType: document.getElementById('invoiceType').value,
        customerName: document.getElementById('customerName').value,
        customerGstin: document.getElementById('customerGstin').value.toUpperCase(),
        customerAddress: document.getElementById('customerAddress').value,
        customerState: customerState,
        customerStateCode: document.getElementById('customerStateCode').value,
        customerPhone: document.getElementById('customerPhone').value,
        items: items,
        taxableAmount: taxableAmount,
        cgstAmount: isInterState ? 0 : totalGst / 2,
        sgstAmount: isInterState ? 0 : totalGst / 2,
        igstAmount: isInterState ? totalGst : 0,
        grandTotal: taxableAmount + totalGst,
        notes: document.getElementById('invoiceNotes').value,
        createdAt: new Date().toISOString(),
        createdBy: getFromStorage(APP_CONFIG.storageKeys.currentUser)?.name || 'Unknown'
    };

    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const existingIndex = invoices.findIndex(inv => inv.id === invoice.id);

    if (existingIndex >= 0) {
        invoices[existingIndex] = invoice;
        logActivity('INVOICE_UPDATE', `Invoice ${invoice.invoiceNumber} updated`, invoice.id);
        showToast('Invoice updated successfully!', 'success');
    } else {
        invoices.unshift(invoice);
        // Update next invoice number
        settings.nextInvoiceNumber = (settings.nextInvoiceNumber || 1) + 1;
        saveToStorage(APP_CONFIG.storageKeys.settings, settings);
        logActivity('INVOICE_CREATE', `Invoice ${invoice.invoiceNumber} created - ${formatCurrency(invoice.grandTotal)}`, invoice.id);
        showToast('Invoice saved successfully!', 'success');
    }

    saveToStorage(APP_CONFIG.storageKeys.invoices, invoices);

    // Sync to Google Sheets
    syncToGoogleSheets('Invoices', invoice);

    // Reset form
    resetInvoiceForm();
    navigateTo('invoices');
}

function resetInvoiceForm() {
    document.getElementById('invoiceForm').reset();
    document.getElementById('itemsTableBody').innerHTML = '';
    initInvoiceForm();
}

function saveAndPreview() {
    // Validate form
    const customerName = document.getElementById('customerName').value;
    if (!customerName) {
        showToast('Please enter customer name', 'warning');
        return;
    }

    // Save invoice first
    const form = document.getElementById('invoiceForm');
    const formData = new FormData(form);

    // Create invoice object
    const tbody = document.getElementById('itemsTableBody');
    const items = [];

    for (let row of tbody.children) {
        items.push({
            hsn: row.querySelector('.item-hsn').value,
            description: row.querySelector('.item-desc').value,
            quantity: parseFloat(row.querySelector('.item-qty').value) || 0,
            unit: row.querySelector('.item-unit').value,
            rate: parseFloat(row.querySelector('.item-rate').value) || 0,
            discount: parseFloat(row.querySelector('.item-discount').value) || 0,
            taxable: parseFloat(row.querySelector('.item-taxable').value) || 0,
            gstRate: parseFloat(row.querySelector('.item-gst').value) || 0,
            gstAmount: parseFloat(row.querySelector('.item-gstamt').value) || 0,
            total: parseFloat(row.querySelector('.item-total').value) || 0
        });
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});
    const businessState = settings.businessState;
    const customerState = document.getElementById('customerState').value;
    const isInterState = businessState && customerState && businessState !== customerState;

    const taxableAmount = items.reduce((sum, item) => sum + item.taxable, 0);
    const totalGst = items.reduce((sum, item) => sum + item.gstAmount, 0);

    const invoice = {
        id: document.getElementById('editInvoiceId').value || generateId(),
        invoiceNumber: document.getElementById('invoiceNumber').value,
        invoiceDate: document.getElementById('invoiceDate').value,
        dueDate: document.getElementById('dueDate').value,
        invoiceType: document.getElementById('invoiceType').value,
        customerName: document.getElementById('customerName').value,
        customerGstin: document.getElementById('customerGstin').value.toUpperCase(),
        customerAddress: document.getElementById('customerAddress').value,
        customerState: customerState,
        customerStateCode: document.getElementById('customerStateCode').value,
        customerPhone: document.getElementById('customerPhone').value,
        items: items,
        taxableAmount: taxableAmount,
        cgstAmount: isInterState ? 0 : totalGst / 2,
        sgstAmount: isInterState ? 0 : totalGst / 2,
        igstAmount: isInterState ? totalGst : 0,
        grandTotal: taxableAmount + totalGst,
        notes: document.getElementById('invoiceNotes').value,
        createdAt: new Date().toISOString(),
        createdBy: getFromStorage(APP_CONFIG.storageKeys.currentUser)?.name || 'Unknown'
    };

    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const existingIndex = invoices.findIndex(inv => inv.id === invoice.id);

    if (existingIndex >= 0) {
        invoices[existingIndex] = invoice;
    } else {
        invoices.unshift(invoice);
        settings.nextInvoiceNumber = (settings.nextInvoiceNumber || 1) + 1;
        saveToStorage(APP_CONFIG.storageKeys.settings, settings);
    }

    saveToStorage(APP_CONFIG.storageKeys.invoices, invoices);
    syncToGoogleSheets('Invoices', invoice);

    // Show preview
    viewInvoice(invoice.id);
}

function viewInvoice(id) {
    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const invoice = invoices.find(inv => inv.id === id);

    if (!invoice) {
        showToast('Invoice not found', 'error');
        return;
    }

    currentPreviewInvoiceId = id;
    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    const previewContent = document.getElementById('invoicePreviewContent');
    previewContent.innerHTML = generateInvoiceHTML(invoice, settings);

    document.getElementById('invoicePreviewModal').classList.add('active');
}

function generateInvoiceHTML(invoice, settings) {
    const isInterState = invoice.igstAmount > 0;
    const totalGst = isInterState ? invoice.igstAmount : (invoice.cgstAmount + invoice.sgstAmount);
    const totalDiscount = invoice.items.reduce((sum, item) => sum + (item.discount || 0), 0);

    let itemsHtml = invoice.items.map((item, index) => `
        <tr>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${index + 1}</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${item.hsn || '-'}</td>
            <td style="padding: 10px; border: 1px solid #ddd;">${item.description || '-'}</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${item.quantity}</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${item.rate.toFixed(2)}</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${(item.discount || 0).toFixed(2)}</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${item.taxable.toFixed(2)}</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${item.gstRate}%</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${item.gstAmount.toFixed(2)}</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${item.total.toFixed(2)}</td>
        </tr>
    `).join('');

    return `
        <div class="invoice-preview" id="invoicePrintArea" style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 800px; margin: 0 auto; background: white;">
            <!-- Header Section -->
            <div style="background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%); color: white; padding: 20px 25px; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #c9a227;">${settings.businessName || 'Your Business Name'}</h1>
                    <p style="margin: 5px 0 0; font-size: 12px; opacity: 0.9;">${settings.businessAddress || 'Business Address'}</p>
                    <p style="margin: 3px 0 0; font-size: 12px; opacity: 0.9;">GSTIN: ${settings.businessGstin || 'N/A'} | State: ${settings.businessState || ''} (${settings.businessStateCode || ''})</p>
                    <p style="margin: 3px 0 0; font-size: 12px; opacity: 0.9;">Phone: ${settings.businessPhone || ''} | Email: ${settings.businessEmail || ''}</p>
                </div>
                <div style="text-align: right;">
                    <div style="background: #c9a227; color: #1e3a5f; padding: 8px 20px; border-radius: 4px; font-weight: 700; font-size: 18px;">
                        TAX INVOICE
                    </div>
                </div>
            </div>

            <!-- Invoice Info Bar -->
            <div style="background: #f0f4f8; padding: 15px 25px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1e3a5f;">
                <div style="display: flex; gap: 30px;">
                    <div>
                        <span style="font-size: 11px; color: #666; text-transform: uppercase;">Invoice No</span>
                        <p style="margin: 2px 0 0; font-weight: 600; color: #1e3a5f;">${invoice.invoiceNumber}</p>
                    </div>
                    <div>
                        <span style="font-size: 11px; color: #666; text-transform: uppercase;">Date</span>
                        <p style="margin: 2px 0 0; font-weight: 600; color: #1e3a5f;">${formatDate(invoice.invoiceDate)}</p>
                    </div>
                    <div>
                        <span style="font-size: 11px; color: #666; text-transform: uppercase;">Due Date</span>
                        <p style="margin: 2px 0 0; font-weight: 600; color: #1e3a5f;">${formatDate(invoice.dueDate)}</p>
                    </div>
                </div>
                <div style="background: ${invoice.invoiceType === 'B2B' ? '#1e3a5f' : invoice.invoiceType === 'B2CS' ? '#059669' : '#dc2626'}; color: white; padding: 5px 15px; border-radius: 4px; font-size: 12px; font-weight: 600;">
                    ${invoice.invoiceType}
                </div>
            </div>

            <!-- Bill To / Ship To Section -->
            <div style="padding: 20px 25px; display: flex; gap: 20px;">
                <div style="flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 15px;">
                    <div style="background: #1e3a5f; color: white; padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; display: inline-block; margin-bottom: 10px;">
                        BILL TO
                    </div>
                    <p style="margin: 0; font-weight: 600; font-size: 14px; color: #1e3a5f;">${invoice.customerName}</p>
                    <p style="margin: 5px 0 0; font-size: 12px; color: #666;">${invoice.customerAddress || ''}</p>
                    <p style="margin: 3px 0 0; font-size: 12px; color: #666;">${invoice.customerState || ''} (${invoice.customerStateCode || ''})</p>
                    ${invoice.customerGstin ? `<p style="margin: 3px 0 0; font-size: 12px; color: #666;"><strong>GSTIN:</strong> ${invoice.customerGstin}</p>` : ''}
                    ${invoice.customerPhone ? `<p style="margin: 3px 0 0; font-size: 12px; color: #666;"><strong>Phone:</strong> ${invoice.customerPhone}</p>` : ''}
                </div>
                <div style="flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 15px;">
                    <div style="background: #1e3a5f; color: white; padding: 6px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; display: inline-block; margin-bottom: 10px;">
                        SHIP TO
                    </div>
                    <p style="margin: 0; font-weight: 600; font-size: 14px; color: #1e3a5f;">${invoice.customerName}</p>
                    <p style="margin: 5px 0 0; font-size: 12px; color: #666;">${invoice.customerAddress || ''}</p>
                    <p style="margin: 3px 0 0; font-size: 12px; color: #666;">${invoice.customerState || ''} (${invoice.customerStateCode || ''})</p>
                    <p style="margin: 5px 0 0; font-size: 12px; color: #666;"><strong>Place of Supply:</strong> ${invoice.customerState || ''}</p>
                </div>
            </div>

            <!-- Items Table -->
            <div style="padding: 0 25px;">
                <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                    <thead>
                        <tr style="background: #1e3a5f; color: white;">
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: center; width: 30px;">#</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: center;">HSN/SAC</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: left;">Description</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: center;">Qty</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: right;">Rate</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: right;">Disc.</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: right;">Taxable</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: center;">GST%</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: right;">GST</th>
                            <th style="padding: 10px; border: 1px solid #1e3a5f; text-align: right;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHtml}
                    </tbody>
                </table>
            </div>

            <!-- Amount in Words & Totals -->
            <div style="padding: 20px 25px; display: flex; gap: 20px;">
                <div style="flex: 1;">
                    <div style="background: #fff8e1; border: 1px solid #c9a227; border-radius: 6px; padding: 12px;">
                        <p style="margin: 0; font-size: 11px; color: #666; text-transform: uppercase;">Amount in Words</p>
                        <p style="margin: 5px 0 0; font-weight: 600; color: #1e3a5f; font-size: 13px;">${numberToWords(invoice.grandTotal)}</p>
                    </div>
                    ${invoice.notes ? `
                    <div style="margin-top: 15px;">
                        <p style="margin: 0; font-size: 11px; color: #666; text-transform: uppercase;">Notes</p>
                        <p style="margin: 5px 0 0; font-size: 12px; color: #333;">${invoice.notes}</p>
                    </div>
                    ` : ''}
                </div>
                <div style="width: 280px;">
                    <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">Subtotal</td>
                            <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e2e8f0;">${formatCurrency(invoice.taxableAmount + totalDiscount)}</td>
                        </tr>
                        ${totalDiscount > 0 ? `
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; color: #059669;">Discount</td>
                            <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e2e8f0; color: #059669;">- ${formatCurrency(totalDiscount)}</td>
                        </tr>
                        ` : ''}
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">Taxable Amount</td>
                            <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e2e8f0;">${formatCurrency(invoice.taxableAmount)}</td>
                        </tr>
                        ${isInterState ? `
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">IGST</td>
                            <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e2e8f0;">${formatCurrency(invoice.igstAmount)}</td>
                        </tr>
                        ` : `
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">CGST</td>
                            <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e2e8f0;">${formatCurrency(invoice.cgstAmount)}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">SGST</td>
                            <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e2e8f0;">${formatCurrency(invoice.sgstAmount)}</td>
                        </tr>
                        `}
                        <tr style="background: #1e3a5f; color: white;">
                            <td style="padding: 10px; font-weight: 700;">Grand Total</td>
                            <td style="padding: 10px; text-align: right; font-weight: 700; font-size: 14px;">${formatCurrency(invoice.grandTotal)}</td>
                        </tr>
                    </table>
                </div>
            </div>

            <!-- Bank Details & Signature -->
            <div style="padding: 20px 25px; display: flex; gap: 20px; border-top: 1px solid #e2e8f0;">
                ${settings.bankDetails ? `
                <div style="flex: 1;">
                    <p style="margin: 0; font-size: 11px; color: #666; text-transform: uppercase; font-weight: 600;">Bank Details</p>
                    <div style="margin-top: 8px; font-size: 12px; color: #333; white-space: pre-line; line-height: 1.6;">${settings.bankDetails}</div>
                </div>
                ` : '<div style="flex: 1;"></div>'}
                <div style="width: 200px; text-align: center;">
                    <p style="margin: 0; font-size: 11px; color: #666;">For ${settings.businessName || 'Your Business'}</p>
                    <div style="height: 60px; border-bottom: 1px solid #1e3a5f; margin: 10px 0;"></div>
                    <p style="margin: 0; font-size: 11px; color: #1e3a5f; font-weight: 600;">Authorized Signatory</p>
                </div>
            </div>

            <!-- Footer -->
            <div style="background: #1e3a5f; color: white; text-align: center; padding: 10px; font-size: 11px;">
                <p style="margin: 0;">Thank you for your business!</p>
            </div>
        </div>
    `;
}

function closeInvoicePreview() {
    document.getElementById('invoicePreviewModal').classList.remove('active');
    currentPreviewInvoiceId = null;
}

function editInvoice(id) {
    if (!checkPermission('invoiceEdit', 'edit invoices')) return;

    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const invoice = invoices.find(inv => inv.id === id);

    if (!invoice) {
        showToast('Invoice not found', 'error');
        return;
    }

    // Navigate directly to create-invoice without permission check
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === 'create-invoice') {
            item.classList.add('active');
        }
    });
    document.getElementById('pageTitle').textContent = 'Edit Invoice';
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('createInvoicePage').classList.add('active');
    initInvoiceForm();

    // Populate form
    document.getElementById('editInvoiceId').value = invoice.id;
    document.getElementById('invoiceNumber').value = invoice.invoiceNumber;
    document.getElementById('invoiceDate').value = invoice.invoiceDate;
    document.getElementById('dueDate').value = invoice.dueDate;
    selectInvoiceType(invoice.invoiceType);
    document.getElementById('customerName').value = invoice.customerName;
    document.getElementById('customerGstin').value = invoice.customerGstin || '';
    document.getElementById('customerAddress').value = invoice.customerAddress || '';
    document.getElementById('customerState').value = invoice.customerState || '';
    document.getElementById('customerStateCode').value = invoice.customerStateCode || '';
    document.getElementById('customerPhone').value = invoice.customerPhone || '';
    document.getElementById('invoiceNotes').value = invoice.notes || '';

    // Populate items
    const tbody = document.getElementById('itemsTableBody');
    tbody.innerHTML = '';

    invoice.items.forEach((item, index) => {
        addItemRow();
        const row = tbody.children[index];
        row.querySelector('.item-hsn').value = item.hsn || '';
        row.querySelector('.item-desc').value = item.description || '';
        row.querySelector('.item-qty').value = item.quantity;
        row.querySelector('.item-unit').value = item.unit;
        row.querySelector('.item-rate').value = item.rate;
        row.querySelector('.item-discount').value = item.discount;
        row.querySelector('.item-gst').value = item.gstRate;
        calculateRowTotal(index);
    });
}

function deleteInvoice(id) {
    if (!checkPermission('invoiceDelete', 'delete invoices')) return;

    if (!confirm('Are you sure you want to delete this invoice?')) return;

    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const invoice = invoices.find(inv => inv.id === id);
    const index = invoices.findIndex(inv => inv.id === id);

    if (index >= 0) {
        invoices.splice(index, 1);
        saveToStorage(APP_CONFIG.storageKeys.invoices, invoices);
        logActivity('INVOICE_DELETE', `Invoice ${invoice.invoiceNumber} deleted`, id);
        showToast('Invoice deleted successfully!', 'success');
        loadInvoices();
    }
}

// ===== PDF Export =====
function downloadInvoicePdf(id) {
    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const invoice = invoices.find(inv => inv.id === id);

    if (!invoice) {
        showToast('Invoice not found', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    // Create temporary div for PDF
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = generateInvoiceHTML(invoice, settings);
    document.body.appendChild(tempDiv);

    const opt = {
        margin: 10,
        filename: `${invoice.invoiceNumber}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(tempDiv.querySelector('.invoice-preview')).save().then(() => {
        document.body.removeChild(tempDiv);
        logActivity('INVOICE_PDF', `PDF generated for ${invoice.invoiceNumber}`, id);
        showToast('PDF downloaded successfully!', 'success');
    });
}

function downloadCurrentPdf() {
    if (currentPreviewInvoiceId) {
        downloadInvoicePdf(currentPreviewInvoiceId);
    }
}

// ===== WhatsApp Share =====
function shareInvoiceWhatsApp(id) {
    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    const invoice = invoices.find(inv => inv.id === id);

    if (!invoice) {
        showToast('Invoice not found', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    const message = `*Invoice: ${invoice.invoiceNumber}*
From: ${settings.businessName || 'Our Company'}
Date: ${formatDate(invoice.invoiceDate)}
Due: ${formatDate(invoice.dueDate)}

*Bill To:*
${invoice.customerName}
${invoice.customerAddress || ''}

*Amount Details:*
Taxable: ${formatCurrency(invoice.taxableAmount)}
GST: ${formatCurrency(invoice.cgstAmount + invoice.sgstAmount + invoice.igstAmount)}
*Grand Total: ${formatCurrency(invoice.grandTotal)}*

Thank you for your business!`;

    const phone = invoice.customerPhone ? invoice.customerPhone.replace(/[^0-9]/g, '') : '';
    const url = phone
        ? `https://wa.me/${phone.startsWith('91') ? phone : '91' + phone}?text=${encodeURIComponent(message)}`
        : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank');
    logActivity('INVOICE_WHATSAPP', `WhatsApp share for ${invoice.invoiceNumber}`, id);
}

function shareCurrentWhatsApp() {
    if (currentPreviewInvoiceId) {
        shareInvoiceWhatsApp(currentPreviewInvoiceId);
    }
}

function printInvoice() {
    window.print();
}

// ===== Expenses =====
function loadExpenses() {
    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const tbody = document.getElementById('expensesTableBody');
    const canEdit = hasPermission('expenseEdit');
    const canDelete = hasPermission('expenseDelete');

    if (expenses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">No expenses found</td></tr>';
        return;
    }

    tbody.innerHTML = expenses.map(exp => `
        <tr>
            <td>${exp.voucherNo}</td>
            <td>${formatDate(exp.date)}</td>
            <td>${exp.category}</td>
            <td>${exp.vendor}</td>
            <td>${formatCurrency(exp.amount)}</td>
            <td>${formatCurrency(exp.gstAmount || 0)}</td>
            <td>${formatCurrency(exp.total)}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewExpense('${exp.id}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${canEdit ? `
                    <button class="action-btn edit" onclick="editExpense('${exp.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    <button class="action-btn pdf" onclick="downloadExpensePdf('${exp.id}')" title="PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                    <button class="action-btn whatsapp" onclick="shareExpenseWhatsApp('${exp.id}')" title="WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </button>
                    ${canDelete ? `
                    <button class="action-btn delete" onclick="deleteExpense('${exp.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function filterExpenses() {
    const category = document.getElementById('expenseCategoryFilter').value;
    const dateFrom = document.getElementById('expenseDateFrom').value;
    const dateTo = document.getElementById('expenseDateTo').value;

    let expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);

    if (category) {
        expenses = expenses.filter(exp => exp.category === category);
    }
    if (dateFrom) {
        expenses = expenses.filter(exp => exp.date >= dateFrom);
    }
    if (dateTo) {
        expenses = expenses.filter(exp => exp.date <= dateTo);
    }

    const tbody = document.getElementById('expensesTableBody');
    const canEdit = hasPermission('expenseEdit');
    const canDelete = hasPermission('expenseDelete');

    if (expenses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">No expenses match the filter criteria</td></tr>';
        return;
    }

    tbody.innerHTML = expenses.map(exp => `
        <tr>
            <td>${exp.voucherNo}</td>
            <td>${formatDate(exp.date)}</td>
            <td>${exp.category}</td>
            <td>${exp.vendor}</td>
            <td>${formatCurrency(exp.amount)}</td>
            <td>${formatCurrency(exp.gstAmount || 0)}</td>
            <td>${formatCurrency(exp.total)}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewExpense('${exp.id}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${canEdit ? `
                    <button class="action-btn edit" onclick="editExpense('${exp.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    <button class="action-btn pdf" onclick="downloadExpensePdf('${exp.id}')" title="PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                    <button class="action-btn whatsapp" onclick="shareExpenseWhatsApp('${exp.id}')" title="WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </button>
                    ${canDelete ? `
                    <button class="action-btn delete" onclick="deleteExpense('${exp.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function openExpenseModal() {
    document.getElementById('expenseModalTitle').textContent = 'New Expense';
    document.getElementById('expenseForm').reset();
    document.getElementById('editExpenseId').value = '';
    document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];

    // Generate voucher number
    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const nextNum = expenses.length + 1;
    document.getElementById('expenseVoucherNo').value = 'EXP/' + String(nextNum).padStart(4, '0');

    document.getElementById('expenseModal').classList.add('active');
}

function closeExpenseModal() {
    document.getElementById('expenseModal').classList.remove('active');
}

function calculateExpenseTotal() {
    const amount = parseFloat(document.getElementById('expenseAmount').value) || 0;
    const gstRate = parseFloat(document.getElementById('expenseGstRate').value) || 0;
    const gstAmount = (amount * gstRate) / 100;
    const total = amount + gstAmount;

    document.getElementById('expenseGstAmount').value = gstAmount.toFixed(2);
    document.getElementById('expenseTotal').value = total.toFixed(2);
}

function saveExpense(event) {
    event.preventDefault();

    const expense = {
        id: document.getElementById('editExpenseId').value || generateId(),
        voucherNo: document.getElementById('expenseVoucherNo').value,
        date: document.getElementById('expenseDate').value,
        category: document.getElementById('expenseCategory').value,
        vendor: document.getElementById('expenseVendor').value,
        amount: parseFloat(document.getElementById('expenseAmount').value) || 0,
        gstRate: parseFloat(document.getElementById('expenseGstRate').value) || 0,
        gstAmount: parseFloat(document.getElementById('expenseGstAmount').value) || 0,
        total: parseFloat(document.getElementById('expenseTotal').value) || 0,
        paymentMethod: document.getElementById('expensePaymentMethod').value,
        description: document.getElementById('expenseDescription').value,
        createdAt: new Date().toISOString(),
        createdBy: getFromStorage(APP_CONFIG.storageKeys.currentUser)?.name || 'Unknown'
    };

    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const existingIndex = expenses.findIndex(exp => exp.id === expense.id);

    if (existingIndex >= 0) {
        expenses[existingIndex] = expense;
        logActivity('EXPENSE_UPDATE', `Expense ${expense.voucherNo} updated`, expense.id);
        showToast('Expense updated successfully!', 'success');
    } else {
        expenses.unshift(expense);
        logActivity('EXPENSE_CREATE', `Expense ${expense.voucherNo} created - ${formatCurrency(expense.total)}`, expense.id);
        showToast('Expense saved successfully!', 'success');
    }

    saveToStorage(APP_CONFIG.storageKeys.expenses, expenses);
    syncToGoogleSheets('Expenses', expense);

    closeExpenseModal();
    loadExpenses();
}

function viewExpense(id) {
    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const expense = expenses.find(exp => exp.id === id);

    if (!expense) {
        showToast('Expense not found', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    const previewContent = document.getElementById('invoicePreviewContent');
    previewContent.innerHTML = `
        <div class="invoice-preview" id="invoicePrintArea">
            <div class="invoice-header">
                <div class="invoice-company">
                    <h2>${settings.businessName || 'Your Business Name'}</h2>
                    <p>${settings.businessAddress || 'Business Address'}</p>
                </div>
                <div class="invoice-title">
                    <h1>EXPENSE VOUCHER</h1>
                    <p><strong>${expense.voucherNo}</strong></p>
                    <p>Date: ${formatDate(expense.date)}</p>
                </div>
            </div>

            <div style="margin: 2rem 0; padding: 1rem; background: #f8fafc; border-radius: 0.5rem;">
                <p><strong>Vendor/Payee:</strong> ${expense.vendor}</p>
                <p><strong>Category:</strong> ${expense.category}</p>
                <p><strong>Payment Method:</strong> ${expense.paymentMethod}</p>
            </div>

            <table class="preview-totals" style="width: 100%;">
                <tr>
                    <td>Amount:</td>
                    <td style="text-align: right;">${formatCurrency(expense.amount)}</td>
                </tr>
                <tr>
                    <td>GST (${expense.gstRate}%):</td>
                    <td style="text-align: right;">${formatCurrency(expense.gstAmount)}</td>
                </tr>
                <tr>
                    <td><strong>Total:</strong></td>
                    <td style="text-align: right;"><strong>${formatCurrency(expense.total)}</strong></td>
                </tr>
            </table>

            ${expense.description ? `
            <div style="margin-top: 1rem;">
                <h4>Description</h4>
                <p>${expense.description}</p>
            </div>
            ` : ''}
        </div>
    `;

    currentPreviewInvoiceId = id;
    document.getElementById('invoicePreviewModal').classList.add('active');
}

function editExpense(id) {
    if (!checkPermission('expenseEdit', 'edit expenses')) return;

    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const expense = expenses.find(exp => exp.id === id);

    if (!expense) {
        showToast('Expense not found', 'error');
        return;
    }

    document.getElementById('expenseModalTitle').textContent = 'Edit Expense';
    document.getElementById('editExpenseId').value = expense.id;
    document.getElementById('expenseVoucherNo').value = expense.voucherNo;
    document.getElementById('expenseDate').value = expense.date;
    document.getElementById('expenseCategory').value = expense.category;
    document.getElementById('expenseVendor').value = expense.vendor;
    document.getElementById('expenseAmount').value = expense.amount;
    document.getElementById('expenseGstRate').value = expense.gstRate;
    document.getElementById('expenseGstAmount').value = expense.gstAmount;
    document.getElementById('expenseTotal').value = expense.total;
    document.getElementById('expensePaymentMethod').value = expense.paymentMethod;
    document.getElementById('expenseDescription').value = expense.description || '';

    document.getElementById('expenseModal').classList.add('active');
}

function deleteExpense(id) {
    if (!checkPermission('expenseDelete', 'delete expenses')) return;

    if (!confirm('Are you sure you want to delete this expense?')) return;

    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const expense = expenses.find(exp => exp.id === id);
    const index = expenses.findIndex(exp => exp.id === id);

    if (index >= 0) {
        expenses.splice(index, 1);
        saveToStorage(APP_CONFIG.storageKeys.expenses, expenses);
        logActivity('EXPENSE_DELETE', `Expense ${expense.voucherNo} deleted`, id);
        showToast('Expense deleted successfully!', 'success');
        loadExpenses();
    }
}

function downloadExpensePdf(id) {
    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const expense = expenses.find(exp => exp.id === id);

    if (!expense) {
        showToast('Expense not found', 'error');
        return;
    }

    viewExpense(id);

    setTimeout(() => {
        const element = document.getElementById('invoicePrintArea');
        const opt = {
            margin: 10,
            filename: `${expense.voucherNo}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).save().then(() => {
            closeInvoicePreview();
            logActivity('EXPENSE_PDF', `PDF generated for ${expense.voucherNo}`, id);
            showToast('PDF downloaded successfully!', 'success');
        });
    }, 500);
}

function shareExpenseWhatsApp(id) {
    const expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);
    const expense = expenses.find(exp => exp.id === id);

    if (!expense) {
        showToast('Expense not found', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    const message = `*Expense Voucher: ${expense.voucherNo}*
From: ${settings.businessName || 'Our Company'}
Date: ${formatDate(expense.date)}

*Details:*
Vendor: ${expense.vendor}
Category: ${expense.category}
Payment: ${expense.paymentMethod}

Amount: ${formatCurrency(expense.amount)}
GST: ${formatCurrency(expense.gstAmount)}
*Total: ${formatCurrency(expense.total)}*`;

    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    logActivity('EXPENSE_WHATSAPP', `WhatsApp share for ${expense.voucherNo}`, id);
}

// ===== Receipts =====
function loadReceipts() {
    const receipts = getFromStorage(APP_CONFIG.storageKeys.receipts, []);
    const tbody = document.getElementById('receiptsTableBody');
    const canEdit = hasPermission('receiptEdit');
    const canDelete = hasPermission('receiptDelete');

    if (receipts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No receipts found</td></tr>';
        return;
    }

    tbody.innerHTML = receipts.map(rec => `
        <tr>
            <td>${rec.receiptNo}</td>
            <td>${formatDate(rec.date)}</td>
            <td>${rec.receivedFrom}</td>
            <td>${formatCurrency(rec.amount)}</td>
            <td>${rec.mode}</td>
            <td>${rec.description || '-'}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn pdf" onclick="downloadReceiptPdf('${rec.id}')" title="PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                    <button class="action-btn whatsapp" onclick="shareReceiptWhatsApp('${rec.id}')" title="WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </button>
                    ${canEdit ? `
                    <button class="action-btn edit" onclick="editReceipt('${rec.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    ${canDelete ? `
                    <button class="action-btn delete" onclick="deleteReceipt('${rec.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function openReceiptModal() {
    document.getElementById('receiptModalTitle').textContent = 'New Receipt';
    document.getElementById('receiptForm').reset();
    document.getElementById('editReceiptId').value = '';
    document.getElementById('receiptDate').value = new Date().toISOString().split('T')[0];

    const receipts = getFromStorage(APP_CONFIG.storageKeys.receipts, []);
    const nextNum = receipts.length + 1;
    document.getElementById('receiptNo').value = 'RCT/' + String(nextNum).padStart(4, '0');

    document.getElementById('receiptModal').classList.add('active');
}

function closeReceiptModal() {
    document.getElementById('receiptModal').classList.remove('active');
}

function saveReceipt(event) {
    event.preventDefault();

    const receipt = {
        id: document.getElementById('editReceiptId').value || generateId(),
        receiptNo: document.getElementById('receiptNo').value,
        date: document.getElementById('receiptDate').value,
        receivedFrom: document.getElementById('receiptFrom').value,
        amount: parseFloat(document.getElementById('receiptAmount').value) || 0,
        mode: document.getElementById('receiptMode').value,
        description: document.getElementById('receiptDescription').value,
        createdAt: new Date().toISOString(),
        createdBy: getFromStorage(APP_CONFIG.storageKeys.currentUser)?.name || 'Unknown'
    };

    const receipts = getFromStorage(APP_CONFIG.storageKeys.receipts, []);
    const existingIndex = receipts.findIndex(rec => rec.id === receipt.id);

    if (existingIndex >= 0) {
        receipts[existingIndex] = receipt;
        logActivity('RECEIPT_UPDATE', `Receipt ${receipt.receiptNo} updated`, receipt.id);
        showToast('Receipt updated successfully!', 'success');
    } else {
        receipts.unshift(receipt);
        logActivity('RECEIPT_CREATE', `Receipt ${receipt.receiptNo} created - ${formatCurrency(receipt.amount)}`, receipt.id);
        showToast('Receipt saved successfully!', 'success');
    }

    saveToStorage(APP_CONFIG.storageKeys.receipts, receipts);
    syncToGoogleSheets('Receipts', receipt);

    closeReceiptModal();
    loadReceipts();
}

function editReceipt(id) {
    if (!checkPermission('receiptEdit', 'edit receipts')) return;

    const receipts = getFromStorage(APP_CONFIG.storageKeys.receipts, []);
    const receipt = receipts.find(rec => rec.id === id);

    if (!receipt) {
        showToast('Receipt not found', 'error');
        return;
    }

    document.getElementById('receiptModalTitle').textContent = 'Edit Receipt';
    document.getElementById('editReceiptId').value = receipt.id;
    document.getElementById('receiptNo').value = receipt.receiptNo;
    document.getElementById('receiptDate').value = receipt.date;
    document.getElementById('receiptFrom').value = receipt.receivedFrom;
    document.getElementById('receiptAmount').value = receipt.amount;
    document.getElementById('receiptMode').value = receipt.mode;
    document.getElementById('receiptDescription').value = receipt.description || '';

    document.getElementById('receiptModal').classList.add('active');
}

function deleteReceipt(id) {
    if (!checkPermission('receiptDelete', 'delete receipts')) return;

    if (!confirm('Are you sure you want to delete this receipt?')) return;

    const receipts = getFromStorage(APP_CONFIG.storageKeys.receipts, []);
    const receipt = receipts.find(rec => rec.id === id);
    const index = receipts.findIndex(rec => rec.id === id);

    if (index >= 0) {
        receipts.splice(index, 1);
        saveToStorage(APP_CONFIG.storageKeys.receipts, receipts);
        logActivity('RECEIPT_DELETE', `Receipt ${receipt.receiptNo} deleted`, id);
        showToast('Receipt deleted successfully!', 'success');
        loadReceipts();
    }
}

function downloadReceiptPdf(id) {
    const receipts = getFromStorage(APP_CONFIG.storageKeys.receipts, []);
    const receipt = receipts.find(rec => rec.id === id);

    if (!receipt) {
        showToast('Receipt not found', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = `
        <div class="invoice-preview" style="padding: 2rem; font-family: Arial, sans-serif;">
            <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 1rem; margin-bottom: 1rem;">
                <div>
                    <h2 style="color: #2563eb; margin: 0;">${settings.businessName || 'Your Business Name'}</h2>
                    <p style="margin: 0.5rem 0 0; color: #666;">${settings.businessAddress || 'Business Address'}</p>
                </div>
                <div style="text-align: right;">
                    <h1 style="margin: 0; font-size: 1.5rem;">RECEIPT VOUCHER</h1>
                    <p style="margin: 0.5rem 0 0;"><strong>${receipt.receiptNo}</strong></p>
                    <p style="margin: 0;">Date: ${formatDate(receipt.date)}</p>
                </div>
            </div>

            <div style="margin: 2rem 0; padding: 1rem; background: #f8fafc; border-radius: 0.5rem;">
                <p><strong>Received From:</strong> ${receipt.receivedFrom}</p>
                <p><strong>Payment Mode:</strong> ${receipt.mode}</p>
            </div>

            <div style="text-align: center; padding: 2rem; border: 2px solid #2563eb; border-radius: 0.5rem; margin: 2rem 0;">
                <h2 style="margin: 0; color: #2563eb;">${formatCurrency(receipt.amount)}</h2>
                <p style="margin: 0.5rem 0 0; color: #666;">(${numberToWords(receipt.amount)})</p>
            </div>

            ${receipt.description ? `<p><strong>Description:</strong> ${receipt.description}</p>` : ''}

            <div style="margin-top: 3rem; text-align: right;">
                <p>For ${settings.businessName || 'Your Business'}</p>
                <br><br>
                <p>Authorized Signatory</p>
            </div>
        </div>
    `;
    document.body.appendChild(tempDiv);

    const opt = {
        margin: 10,
        filename: `${receipt.receiptNo}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(tempDiv.querySelector('.invoice-preview')).save().then(() => {
        document.body.removeChild(tempDiv);
        logActivity('RECEIPT_PDF', `PDF generated for ${receipt.receiptNo}`, id);
        showToast('PDF downloaded successfully!', 'success');
    });
}

function shareReceiptWhatsApp(id) {
    const receipts = getFromStorage(APP_CONFIG.storageKeys.receipts, []);
    const receipt = receipts.find(rec => rec.id === id);

    if (!receipt) {
        showToast('Receipt not found', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    const message = `*Receipt Voucher: ${receipt.receiptNo}*
From: ${settings.businessName || 'Our Company'}
Date: ${formatDate(receipt.date)}

Received From: ${receipt.receivedFrom}
*Amount: ${formatCurrency(receipt.amount)}*
Mode: ${receipt.mode}

${receipt.description ? `Description: ${receipt.description}` : ''}

Thank you!`;

    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    logActivity('RECEIPT_WHATSAPP', `WhatsApp share for ${receipt.receiptNo}`, id);
}

// ===== Payments =====
function loadPayments() {
    const payments = getFromStorage(APP_CONFIG.storageKeys.payments, []);
    const tbody = document.getElementById('paymentsTableBody');
    const canEdit = hasPermission('paymentEdit');
    const canDelete = hasPermission('paymentDelete');

    if (payments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No payments found</td></tr>';
        return;
    }

    tbody.innerHTML = payments.map(pay => `
        <tr>
            <td>${pay.paymentNo}</td>
            <td>${formatDate(pay.date)}</td>
            <td>${pay.paidTo}</td>
            <td>${formatCurrency(pay.amount)}</td>
            <td>${pay.mode}</td>
            <td>${pay.description || '-'}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn pdf" onclick="downloadPaymentPdf('${pay.id}')" title="PDF">
                        <i class="fas fa-file-pdf"></i>
                    </button>
                    <button class="action-btn whatsapp" onclick="sharePaymentWhatsApp('${pay.id}')" title="WhatsApp">
                        <i class="fab fa-whatsapp"></i>
                    </button>
                    ${canEdit ? `
                    <button class="action-btn edit" onclick="editPayment('${pay.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    ${canDelete ? `
                    <button class="action-btn delete" onclick="deletePayment('${pay.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function openPaymentModal() {
    document.getElementById('paymentModalTitle').textContent = 'New Payment';
    document.getElementById('paymentForm').reset();
    document.getElementById('editPaymentId').value = '';
    document.getElementById('paymentDate').value = new Date().toISOString().split('T')[0];

    const payments = getFromStorage(APP_CONFIG.storageKeys.payments, []);
    const nextNum = payments.length + 1;
    document.getElementById('paymentNo').value = 'PAY/' + String(nextNum).padStart(4, '0');

    document.getElementById('paymentModal').classList.add('active');
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
}

function savePayment(event) {
    event.preventDefault();

    const payment = {
        id: document.getElementById('editPaymentId').value || generateId(),
        paymentNo: document.getElementById('paymentNo').value,
        date: document.getElementById('paymentDate').value,
        paidTo: document.getElementById('paymentTo').value,
        amount: parseFloat(document.getElementById('paymentAmount').value) || 0,
        mode: document.getElementById('paymentMode').value,
        description: document.getElementById('paymentDescription').value,
        createdAt: new Date().toISOString(),
        createdBy: getFromStorage(APP_CONFIG.storageKeys.currentUser)?.name || 'Unknown'
    };

    const payments = getFromStorage(APP_CONFIG.storageKeys.payments, []);
    const existingIndex = payments.findIndex(pay => pay.id === payment.id);

    if (existingIndex >= 0) {
        payments[existingIndex] = payment;
        logActivity('PAYMENT_UPDATE', `Payment ${payment.paymentNo} updated`, payment.id);
        showToast('Payment updated successfully!', 'success');
    } else {
        payments.unshift(payment);
        logActivity('PAYMENT_CREATE', `Payment ${payment.paymentNo} created - ${formatCurrency(payment.amount)}`, payment.id);
        showToast('Payment saved successfully!', 'success');
    }

    saveToStorage(APP_CONFIG.storageKeys.payments, payments);
    syncToGoogleSheets('Payments', payment);

    closePaymentModal();
    loadPayments();
}

function editPayment(id) {
    if (!checkPermission('paymentEdit', 'edit payments')) return;

    const payments = getFromStorage(APP_CONFIG.storageKeys.payments, []);
    const payment = payments.find(pay => pay.id === id);

    if (!payment) {
        showToast('Payment not found', 'error');
        return;
    }

    document.getElementById('paymentModalTitle').textContent = 'Edit Payment';
    document.getElementById('editPaymentId').value = payment.id;
    document.getElementById('paymentNo').value = payment.paymentNo;
    document.getElementById('paymentDate').value = payment.date;
    document.getElementById('paymentTo').value = payment.paidTo;
    document.getElementById('paymentAmount').value = payment.amount;
    document.getElementById('paymentMode').value = payment.mode;
    document.getElementById('paymentDescription').value = payment.description || '';

    document.getElementById('paymentModal').classList.add('active');
}

function deletePayment(id) {
    if (!checkPermission('paymentDelete', 'delete payments')) return;

    if (!confirm('Are you sure you want to delete this payment?')) return;

    const payments = getFromStorage(APP_CONFIG.storageKeys.payments, []);
    const payment = payments.find(pay => pay.id === id);
    const index = payments.findIndex(pay => pay.id === id);

    if (index >= 0) {
        payments.splice(index, 1);
        saveToStorage(APP_CONFIG.storageKeys.payments, payments);
        logActivity('PAYMENT_DELETE', `Payment ${payment.paymentNo} deleted`, id);
        showToast('Payment deleted successfully!', 'success');
        loadPayments();
    }
}

function downloadPaymentPdf(id) {
    const payments = getFromStorage(APP_CONFIG.storageKeys.payments, []);
    const payment = payments.find(pay => pay.id === id);

    if (!payment) {
        showToast('Payment not found', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = `
        <div class="invoice-preview" style="padding: 2rem; font-family: Arial, sans-serif;">
            <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 1rem; margin-bottom: 1rem;">
                <div>
                    <h2 style="color: #2563eb; margin: 0;">${settings.businessName || 'Your Business Name'}</h2>
                    <p style="margin: 0.5rem 0 0; color: #666;">${settings.businessAddress || 'Business Address'}</p>
                </div>
                <div style="text-align: right;">
                    <h1 style="margin: 0; font-size: 1.5rem;">PAYMENT VOUCHER</h1>
                    <p style="margin: 0.5rem 0 0;"><strong>${payment.paymentNo}</strong></p>
                    <p style="margin: 0;">Date: ${formatDate(payment.date)}</p>
                </div>
            </div>

            <div style="margin: 2rem 0; padding: 1rem; background: #f8fafc; border-radius: 0.5rem;">
                <p><strong>Paid To:</strong> ${payment.paidTo}</p>
                <p><strong>Payment Mode:</strong> ${payment.mode}</p>
            </div>

            <div style="text-align: center; padding: 2rem; border: 2px solid #ef4444; border-radius: 0.5rem; margin: 2rem 0;">
                <h2 style="margin: 0; color: #ef4444;">${formatCurrency(payment.amount)}</h2>
                <p style="margin: 0.5rem 0 0; color: #666;">(${numberToWords(payment.amount)})</p>
            </div>

            ${payment.description ? `<p><strong>Description:</strong> ${payment.description}</p>` : ''}

            <div style="margin-top: 3rem; text-align: right;">
                <p>For ${settings.businessName || 'Your Business'}</p>
                <br><br>
                <p>Authorized Signatory</p>
            </div>
        </div>
    `;
    document.body.appendChild(tempDiv);

    const opt = {
        margin: 10,
        filename: `${payment.paymentNo}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(tempDiv.querySelector('.invoice-preview')).save().then(() => {
        document.body.removeChild(tempDiv);
        logActivity('PAYMENT_PDF', `PDF generated for ${payment.paymentNo}`, id);
        showToast('PDF downloaded successfully!', 'success');
    });
}

function sharePaymentWhatsApp(id) {
    const payments = getFromStorage(APP_CONFIG.storageKeys.payments, []);
    const payment = payments.find(pay => pay.id === id);

    if (!payment) {
        showToast('Payment not found', 'error');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    const message = `*Payment Voucher: ${payment.paymentNo}*
From: ${settings.businessName || 'Our Company'}
Date: ${formatDate(payment.date)}

Paid To: ${payment.paidTo}
*Amount: ${formatCurrency(payment.amount)}*
Mode: ${payment.mode}

${payment.description ? `Description: ${payment.description}` : ''}`;

    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    logActivity('PAYMENT_WHATSAPP', `WhatsApp share for ${payment.paymentNo}`, id);
}

// ===== Customers =====
function loadCustomers() {
    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);
    const tbody = document.getElementById('customersTableBody');
    const canManage = hasPermission('customers');
    const canDelete = isAdmin(); // Only admin can delete customers

    if (customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">No customers found</td></tr>';
        return;
    }

    tbody.innerHTML = customers.map(cust => `
        <tr>
            <td>${cust.name}</td>
            <td>${cust.gstin || '-'}</td>
            <td>${cust.state || '-'}</td>
            <td>${cust.phone || '-'}</td>
            <td>${cust.email || '-'}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewCustomer('${cust.id}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${canManage ? `
                    <button class="action-btn edit" onclick="editCustomer('${cust.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    ${canDelete ? `
                    <button class="action-btn delete" onclick="deleteCustomer('${cust.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function openCustomerModal() {
    document.getElementById('customerModalTitle').textContent = 'New Customer';
    document.getElementById('customerForm').reset();
    document.getElementById('editCustomerId').value = '';

    // Populate state dropdown
    const stateSelect = document.getElementById('custState');
    stateSelect.innerHTML = '<option value="">Select State</option>';
    INDIAN_STATES.forEach(state => {
        stateSelect.innerHTML += `<option value="${state.name}" data-code="${state.code}">${state.name}</option>`;
    });

    document.getElementById('customerModal').classList.add('active');
}

function closeCustomerModal() {
    document.getElementById('customerModal').classList.remove('active');
}

function updateCustStateCode() {
    const stateSelect = document.getElementById('custState');
    const stateCodeInput = document.getElementById('custStateCode');
    const selectedOption = stateSelect.options[stateSelect.selectedIndex];
    stateCodeInput.value = selectedOption.dataset.code || '';
}

function saveCustomer(event) {
    event.preventDefault();

    const customer = {
        id: document.getElementById('editCustomerId').value || generateId(),
        name: document.getElementById('custName').value,
        gstin: document.getElementById('custGstin').value.toUpperCase(),
        address: document.getElementById('custAddress').value,
        state: document.getElementById('custState').value,
        stateCode: document.getElementById('custStateCode').value,
        phone: document.getElementById('custPhone').value,
        email: document.getElementById('custEmail').value,
        createdAt: new Date().toISOString()
    };

    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);
    const existingIndex = customers.findIndex(c => c.id === customer.id);

    if (existingIndex >= 0) {
        customers[existingIndex] = customer;
        logActivity('CUSTOMER_UPDATE', `Customer ${customer.name} updated`, customer.id);
        showToast('Customer updated successfully!', 'success');
    } else {
        customers.unshift(customer);
        logActivity('CUSTOMER_CREATE', `Customer ${customer.name} created`, customer.id);
        showToast('Customer saved successfully!', 'success');
    }

    saveToStorage(APP_CONFIG.storageKeys.customers, customers);
    syncToGoogleSheets('Customers', customer);

    closeCustomerModal();
    loadCustomers();
}

function editCustomer(id) {
    if (!checkPermission('customers', 'edit customers')) return;

    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);
    const customer = customers.find(c => c.id === id);

    if (!customer) {
        showToast('Customer not found', 'error');
        return;
    }

    document.getElementById('customerModalTitle').textContent = 'Edit Customer';
    document.getElementById('editCustomerId').value = customer.id;
    document.getElementById('custName').value = customer.name;
    document.getElementById('custGstin').value = customer.gstin || '';
    document.getElementById('custAddress').value = customer.address || '';

    // Populate state dropdown
    const stateSelect = document.getElementById('custState');
    stateSelect.innerHTML = '<option value="">Select State</option>';
    INDIAN_STATES.forEach(state => {
        stateSelect.innerHTML += `<option value="${state.name}" data-code="${state.code}">${state.name}</option>`;
    });
    stateSelect.value = customer.state || '';
    document.getElementById('custStateCode').value = customer.stateCode || '';

    document.getElementById('custPhone').value = customer.phone || '';
    document.getElementById('custEmail').value = customer.email || '';

    document.getElementById('customerModal').classList.add('active');
}

function deleteCustomer(id) {
    if (!requireAdmin('delete customers')) return;

    if (!confirm('Are you sure you want to delete this customer?')) return;

    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);
    const customer = customers.find(c => c.id === id);
    const index = customers.findIndex(c => c.id === id);

    if (index >= 0) {
        customers.splice(index, 1);
        saveToStorage(APP_CONFIG.storageKeys.customers, customers);
        logActivity('CUSTOMER_DELETE', `Customer ${customer.name} deleted`, id);
        showToast('Customer deleted successfully!', 'success');
        loadCustomers();
    }
}

function viewCustomer(id) {
    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);
    const customer = customers.find(c => c.id === id);

    if (customer) {
        alert(`Customer Details:\n\nName: ${customer.name}\nGSTIN: ${customer.gstin || 'N/A'}\nAddress: ${customer.address || 'N/A'}\nState: ${customer.state || 'N/A'}\nPhone: ${customer.phone || 'N/A'}\nEmail: ${customer.email || 'N/A'}`);
    }
}

// ===== Products =====
function loadProducts() {
    const products = getFromStorage(APP_CONFIG.storageKeys.products, []);
    const tbody = document.getElementById('productsTableBody');
    const canManage = hasPermission('products');
    const canDelete = isAdmin(); // Only admin can delete products

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No products found</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(prod => `
        <tr>
            <td>${prod.name}</td>
            <td>${prod.hsn || '-'}</td>
            <td>${prod.type}</td>
            <td>${prod.unit}</td>
            <td>${formatCurrency(prod.rate)}</td>
            <td>${prod.gstRate}%</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn view" onclick="viewProduct('${prod.id}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${canManage ? `
                    <button class="action-btn edit" onclick="editProduct('${prod.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ` : ''}
                    ${canDelete ? `
                    <button class="action-btn delete" onclick="deleteProduct('${prod.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `).join('');
}

function openProductModal() {
    document.getElementById('productModalTitle').textContent = 'New Product';
    document.getElementById('productForm').reset();
    document.getElementById('editProductId').value = '';
    document.getElementById('productModal').classList.add('active');
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

function saveProduct(event) {
    event.preventDefault();

    const product = {
        id: document.getElementById('editProductId').value || generateId(),
        name: document.getElementById('prodName').value,
        hsn: document.getElementById('prodHsn').value,
        type: document.getElementById('prodType').value,
        unit: document.getElementById('prodUnit').value,
        rate: parseFloat(document.getElementById('prodRate').value) || 0,
        gstRate: parseFloat(document.getElementById('prodGstRate').value) || 18,
        description: document.getElementById('prodDescription').value,
        createdAt: new Date().toISOString()
    };

    const products = getFromStorage(APP_CONFIG.storageKeys.products, []);
    const existingIndex = products.findIndex(p => p.id === product.id);

    if (existingIndex >= 0) {
        products[existingIndex] = product;
        logActivity('PRODUCT_UPDATE', `Product ${product.name} updated`, product.id);
        showToast('Product updated successfully!', 'success');
    } else {
        products.unshift(product);
        logActivity('PRODUCT_CREATE', `Product ${product.name} created`, product.id);
        showToast('Product saved successfully!', 'success');
    }

    saveToStorage(APP_CONFIG.storageKeys.products, products);
    syncToGoogleSheets('Products', product);

    closeProductModal();
    loadProducts();
}

function editProduct(id) {
    if (!checkPermission('products', 'edit products')) return;

    const products = getFromStorage(APP_CONFIG.storageKeys.products, []);
    const product = products.find(p => p.id === id);

    if (!product) {
        showToast('Product not found', 'error');
        return;
    }

    document.getElementById('productModalTitle').textContent = 'Edit Product';
    document.getElementById('editProductId').value = product.id;
    document.getElementById('prodName').value = product.name;
    document.getElementById('prodHsn').value = product.hsn || '';
    document.getElementById('prodType').value = product.type;
    document.getElementById('prodUnit').value = product.unit;
    document.getElementById('prodRate').value = product.rate;
    document.getElementById('prodGstRate').value = product.gstRate;
    document.getElementById('prodDescription').value = product.description || '';

    document.getElementById('productModal').classList.add('active');
}

function deleteProduct(id) {
    if (!requireAdmin('delete products')) return;

    if (!confirm('Are you sure you want to delete this product?')) return;

    const products = getFromStorage(APP_CONFIG.storageKeys.products, []);
    const product = products.find(p => p.id === id);
    const index = products.findIndex(p => p.id === id);

    if (index >= 0) {
        products.splice(index, 1);
        saveToStorage(APP_CONFIG.storageKeys.products, products);
        logActivity('PRODUCT_DELETE', `Product ${product.name} deleted`, id);
        showToast('Product deleted successfully!', 'success');
        loadProducts();
    }
}

function viewProduct(id) {
    const products = getFromStorage(APP_CONFIG.storageKeys.products, []);
    const product = products.find(p => p.id === id);

    if (product) {
        alert(`Product Details:\n\nName: ${product.name}\nHSN/SAC: ${product.hsn || 'N/A'}\nType: ${product.type}\nUnit: ${product.unit}\nRate: ${formatCurrency(product.rate)}\nGST: ${product.gstRate}%`);
    }
}

// ===== Activity Log =====
function loadActivityLog() {
    const logs = getFromStorage(APP_CONFIG.storageKeys.activityLog, []);
    const tbody = document.getElementById('activityLogTableBody');

    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No activity found</td></tr>';
        return;
    }

    tbody.innerHTML = logs.slice(0, 100).map(log => `
        <tr>
            <td>${formatDateTime(log.timestamp)}</td>
            <td>${log.userName}</td>
            <td>${log.action}</td>
            <td>${log.details}</td>
        </tr>
    `).join('');
}

// ===== User Management =====
function loadUsers() {
    if (!isAdmin()) {
        showToast('Access denied. Admin only.', 'error');
        navigateTo('dashboard');
        return;
    }

    const users = getFromStorage(APP_CONFIG.storageKeys.users, []);
    const tbody = document.getElementById('usersTableBody');
    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => {
        // Generate permissions summary for display
        let permSummary = '-';
        if (user.role === 'admin') {
            permSummary = '<span class="badge badge-active">Full Access</span>';
        } else if (user.role === 'management') {
            permSummary = '<span class="badge badge-b2b">All (No Delete)</span>';
        } else if (user.permissions) {
            const perms = [];
            if (user.permissions.invoiceView) perms.push('Inv');
            if (user.permissions.expenseView) perms.push('Exp');
            if (user.permissions.receiptView) perms.push('Rec');
            if (user.permissions.paymentView) perms.push('Pay');
            permSummary = perms.length > 0 ? `<span class="badge badge-b2cs">${perms.join(', ')}</span>` : '<span class="badge badge-inactive">None</span>';
        }

        return `
        <tr>
            <td>${user.name}</td>
            <td>${user.username}</td>
            <td>${user.email || '-'}</td>
            <td><span class="badge badge-${user.role === 'admin' ? 'active' : user.role === 'management' ? 'b2b' : 'b2cs'}">${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span></td>
            <td>${permSummary}</td>
            <td><span class="badge badge-${user.status === 'active' ? 'active' : 'inactive'}">${user.status}</span></td>
            <td>${user.lastLogin ? formatDateTime(user.lastLogin) : 'Never'}</td>
            <td>
                <div class="action-btns">
                    <button class="action-btn edit" onclick="editUser('${user.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ${user.id !== currentUser.id ? `
                    <button class="action-btn delete" onclick="deleteUser('${user.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </div>
            </td>
        </tr>
    `}).join('');
}

function openUserModal() {
    if (!isAdmin()) {
        showToast('Access denied. Admin only.', 'error');
        return;
    }

    document.getElementById('userModalTitle').textContent = 'New User';
    document.getElementById('userForm').reset();
    document.getElementById('editUserId').value = '';
    document.getElementById('userRole').value = 'user';

    // Reset and show permissions section
    setPermissionsInForm(null);
    handleRoleChange();

    document.getElementById('userModal').classList.add('active');
}

function closeUserModal() {
    document.getElementById('userModal').classList.remove('active');
}

function saveUser(event) {
    event.preventDefault();

    if (!isAdmin()) {
        showToast('Access denied. Admin only.', 'error');
        return;
    }

    const userId = document.getElementById('editUserId').value;
    const users = getFromStorage(APP_CONFIG.storageKeys.users, []);
    const role = document.getElementById('userRole').value;

    const userData = {
        id: userId || generateId(),
        name: document.getElementById('userName').value,
        username: document.getElementById('userUsername').value,
        email: document.getElementById('userEmail').value,
        role: role,
        status: document.getElementById('userStatus').value,
        createdAt: new Date().toISOString()
    };

    // Add permissions for user role (admin and management use defaults)
    if (role === 'user') {
        userData.permissions = getPermissionsFromForm();
    } else {
        userData.permissions = null; // Use role-based defaults
    }

    const password = document.getElementById('userPassword').value;
    if (userId) {
        // Editing existing user
        const existingUser = users.find(u => u.id === userId);
        if (existingUser) {
            userData.password = password || existingUser.password;
            userData.createdAt = existingUser.createdAt;
            userData.lastLogin = existingUser.lastLogin;
        }
    } else {
        // New user
        if (!password) {
            showToast('Password is required for new users', 'error');
            return;
        }
        userData.password = password;
        userData.lastLogin = null;
    }

    // Check for duplicate username
    const duplicateUser = users.find(u => u.username === userData.username && u.id !== userData.id);
    if (duplicateUser) {
        showToast('Username already exists!', 'error');
        return;
    }

    const existingIndex = users.findIndex(u => u.id === userData.id);

    if (existingIndex >= 0) {
        users[existingIndex] = userData;
        logActivity('USER_UPDATE', `User ${userData.name} (${userData.role}) updated`, userData.id);
        showToast('User updated successfully!', 'success');
    } else {
        users.push(userData);
        logActivity('USER_CREATE', `User ${userData.name} (${userData.role}) created`, userData.id);
        showToast('User created successfully!', 'success');
    }

    saveToStorage(APP_CONFIG.storageKeys.users, users);
    syncToGoogleSheets('Users', userData);

    closeUserModal();
    loadUsers();
}

function editUser(id) {
    if (!isAdmin()) {
        showToast('Access denied. Admin only.', 'error');
        return;
    }

    const users = getFromStorage(APP_CONFIG.storageKeys.users, []);
    const user = users.find(u => u.id === id);

    if (!user) {
        showToast('User not found', 'error');
        return;
    }

    document.getElementById('userModalTitle').textContent = 'Edit User';
    document.getElementById('editUserId').value = user.id;
    document.getElementById('userName').value = user.name;
    document.getElementById('userUsername').value = user.username;
    document.getElementById('userEmail').value = user.email || '';
    document.getElementById('userPassword').value = '';
    document.getElementById('userRole').value = user.role || 'user';
    document.getElementById('userStatus').value = user.status;

    // Set permissions in form
    if (user.role === 'user' && user.permissions) {
        setPermissionsInForm(user.permissions);
    } else {
        setPermissionsInForm(null);
    }

    // Update UI based on role
    handleRoleChange();

    document.getElementById('userModal').classList.add('active');
}

function deleteUser(id) {
    if (!isAdmin()) {
        showToast('Access denied. Admin only.', 'error');
        return;
    }

    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);
    if (id === currentUser.id) {
        showToast('Cannot delete your own account!', 'error');
        return;
    }

    if (!confirm('Are you sure you want to delete this user?')) return;

    const users = getFromStorage(APP_CONFIG.storageKeys.users, []);
    const user = users.find(u => u.id === id);
    const index = users.findIndex(u => u.id === id);

    if (index >= 0) {
        users.splice(index, 1);
        saveToStorage(APP_CONFIG.storageKeys.users, users);
        logActivity('USER_DELETE', `User ${user.name} deleted`, id);
        showToast('User deleted successfully!', 'success');
        loadUsers();
    }
}

// ===== Reports =====
async function fetchFromGoogleSheets(sheetName) {
    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});

    if (!settings.googleScriptUrl || !settings.googleSheetId) {
        showToast('Please configure Google Sheets in Settings first', 'warning');
        return null;
    }

    try {
        const response = await fetch(`${settings.googleScriptUrl}?action=getData&sheet=${sheetName}&sheetId=${settings.googleSheetId}`, {
            method: 'GET',
            redirect: 'follow'
        });

        if (response.ok) {
            const result = await response.json();
            return result.data || [];
        }
    } catch (error) {
        console.error('Error fetching from Google Sheets:', error);
    }

    return null;
}

function generateSalesReport() {
    const dateFrom = document.getElementById('reportDateFrom')?.value || '';
    const dateTo = document.getElementById('reportDateTo')?.value || '';

    let invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);

    // Filter by date if provided
    if (dateFrom) {
        invoices = invoices.filter(inv => inv.invoiceDate >= dateFrom);
    }
    if (dateTo) {
        invoices = invoices.filter(inv => inv.invoiceDate <= dateTo);
    }

    // Calculate totals
    const totalSales = invoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
    const totalTaxable = invoices.reduce((sum, inv) => sum + (inv.taxableAmount || 0), 0);
    const totalCgst = invoices.reduce((sum, inv) => sum + (inv.cgstAmount || 0), 0);
    const totalSgst = invoices.reduce((sum, inv) => sum + (inv.sgstAmount || 0), 0);
    const totalIgst = invoices.reduce((sum, inv) => sum + (inv.igstAmount || 0), 0);
    const b2bCount = invoices.filter(inv => inv.invoiceType === 'B2B').length;
    const b2csCount = invoices.filter(inv => inv.invoiceType === 'B2CS').length;

    const reportContent = document.getElementById('reportContent');
    reportContent.innerHTML = `
        <div class="report-container">
            <div class="report-header">
                <h2><i class="fas fa-chart-line"></i> Sales Report</h2>
                <p>${dateFrom && dateTo ? `${formatDate(dateFrom)} to ${formatDate(dateTo)}` : 'All Time'}</p>
            </div>

            <div class="report-summary">
                <div class="summary-card">
                    <div class="summary-icon" style="background: #dcfce7;"><i class="fas fa-file-invoice" style="color: #16a34a;"></i></div>
                    <div class="summary-info">
                        <span>Total Invoices</span>
                        <strong>${invoices.length}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: #dbeafe;"><i class="fas fa-rupee-sign" style="color: #2563eb;"></i></div>
                    <div class="summary-info">
                        <span>Total Sales</span>
                        <strong>${formatCurrency(totalSales)}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: #fef3c7;"><i class="fas fa-calculator" style="color: #d97706;"></i></div>
                    <div class="summary-info">
                        <span>Total GST</span>
                        <strong>${formatCurrency(totalCgst + totalSgst + totalIgst)}</strong>
                    </div>
                </div>
            </div>

            <div class="report-grid">
                <div class="report-box">
                    <h4>Invoice Type Breakdown</h4>
                    <table class="report-table">
                        <tr><td>B2B Invoices</td><td>${b2bCount}</td></tr>
                        <tr><td>B2CS Invoices</td><td>${b2csCount}</td></tr>
                        <tr><td>CDNR Invoices</td><td>${invoices.length - b2bCount - b2csCount}</td></tr>
                    </table>
                </div>
                <div class="report-box">
                    <h4>Tax Summary</h4>
                    <table class="report-table">
                        <tr><td>Taxable Amount</td><td>${formatCurrency(totalTaxable)}</td></tr>
                        <tr><td>CGST</td><td>${formatCurrency(totalCgst)}</td></tr>
                        <tr><td>SGST</td><td>${formatCurrency(totalSgst)}</td></tr>
                        <tr><td>IGST</td><td>${formatCurrency(totalIgst)}</td></tr>
                    </table>
                </div>
            </div>

            <div class="report-table-container">
                <h4>Invoice Details</h4>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Invoice No</th>
                            <th>Date</th>
                            <th>Customer</th>
                            <th>Type</th>
                            <th>Taxable</th>
                            <th>GST</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${invoices.length > 0 ? invoices.map(inv => `
                            <tr>
                                <td>${inv.invoiceNumber}</td>
                                <td>${formatDate(inv.invoiceDate)}</td>
                                <td>${inv.customerName}</td>
                                <td><span class="badge badge-${inv.invoiceType.toLowerCase()}">${inv.invoiceType}</span></td>
                                <td>${formatCurrency(inv.taxableAmount)}</td>
                                <td>${formatCurrency((inv.cgstAmount || 0) + (inv.sgstAmount || 0) + (inv.igstAmount || 0))}</td>
                                <td>${formatCurrency(inv.grandTotal)}</td>
                            </tr>
                        `).join('') : '<tr><td colspan="7" class="no-data">No invoices found</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('reportModal').classList.add('active');
    logActivity('REPORT_GENERATE', 'Sales Report generated');
}

function generateExpenseReport() {
    const dateFrom = document.getElementById('reportDateFrom')?.value || '';
    const dateTo = document.getElementById('reportDateTo')?.value || '';

    let expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);

    if (dateFrom) {
        expenses = expenses.filter(exp => exp.date >= dateFrom);
    }
    if (dateTo) {
        expenses = expenses.filter(exp => exp.date <= dateTo);
    }

    const totalAmount = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
    const totalGst = expenses.reduce((sum, exp) => sum + (exp.gstAmount || 0), 0);
    const totalExpense = expenses.reduce((sum, exp) => sum + (exp.total || 0), 0);

    // Group by category
    const categoryTotals = {};
    expenses.forEach(exp => {
        if (!categoryTotals[exp.category]) {
            categoryTotals[exp.category] = { count: 0, total: 0 };
        }
        categoryTotals[exp.category].count++;
        categoryTotals[exp.category].total += exp.total || 0;
    });

    const reportContent = document.getElementById('reportContent');
    reportContent.innerHTML = `
        <div class="report-container">
            <div class="report-header">
                <h2><i class="fas fa-receipt"></i> Expense Report</h2>
                <p>${dateFrom && dateTo ? `${formatDate(dateFrom)} to ${formatDate(dateTo)}` : 'All Time'}</p>
            </div>

            <div class="report-summary">
                <div class="summary-card">
                    <div class="summary-icon" style="background: #fee2e2;"><i class="fas fa-file-invoice-dollar" style="color: #dc2626;"></i></div>
                    <div class="summary-info">
                        <span>Total Vouchers</span>
                        <strong>${expenses.length}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: #fecaca;"><i class="fas fa-rupee-sign" style="color: #ef4444;"></i></div>
                    <div class="summary-info">
                        <span>Total Expenses</span>
                        <strong>${formatCurrency(totalExpense)}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: #fef3c7;"><i class="fas fa-percentage" style="color: #d97706;"></i></div>
                    <div class="summary-info">
                        <span>Input GST</span>
                        <strong>${formatCurrency(totalGst)}</strong>
                    </div>
                </div>
            </div>

            <div class="report-grid">
                <div class="report-box">
                    <h4>Category Breakdown</h4>
                    <table class="report-table">
                        ${Object.entries(categoryTotals).map(([cat, data]) => `
                            <tr><td>${cat}</td><td>${data.count} (${formatCurrency(data.total)})</td></tr>
                        `).join('') || '<tr><td colspan="2">No data</td></tr>'}
                    </table>
                </div>
                <div class="report-box">
                    <h4>Amount Summary</h4>
                    <table class="report-table">
                        <tr><td>Base Amount</td><td>${formatCurrency(totalAmount)}</td></tr>
                        <tr><td>GST Amount</td><td>${formatCurrency(totalGst)}</td></tr>
                        <tr><td><strong>Grand Total</strong></td><td><strong>${formatCurrency(totalExpense)}</strong></td></tr>
                    </table>
                </div>
            </div>

            <div class="report-table-container">
                <h4>Expense Details</h4>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Voucher No</th>
                            <th>Date</th>
                            <th>Vendor</th>
                            <th>Category</th>
                            <th>Amount</th>
                            <th>GST</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${expenses.length > 0 ? expenses.map(exp => `
                            <tr>
                                <td>${exp.voucherNo}</td>
                                <td>${formatDate(exp.date)}</td>
                                <td>${exp.vendor}</td>
                                <td>${exp.category}</td>
                                <td>${formatCurrency(exp.amount)}</td>
                                <td>${formatCurrency(exp.gstAmount)}</td>
                                <td>${formatCurrency(exp.total)}</td>
                            </tr>
                        `).join('') : '<tr><td colspan="7" class="no-data">No expenses found</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('reportModal').classList.add('active');
    logActivity('REPORT_GENERATE', 'Expense Report generated');
}

function generateGSTReport() {
    const dateFrom = document.getElementById('reportDateFrom')?.value || '';
    const dateTo = document.getElementById('reportDateTo')?.value || '';

    let invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);
    let expenses = getFromStorage(APP_CONFIG.storageKeys.expenses, []);

    if (dateFrom) {
        invoices = invoices.filter(inv => inv.invoiceDate >= dateFrom);
        expenses = expenses.filter(exp => exp.date >= dateFrom);
    }
    if (dateTo) {
        invoices = invoices.filter(inv => inv.invoiceDate <= dateTo);
        expenses = expenses.filter(exp => exp.date <= dateTo);
    }

    // Output GST (from sales)
    const outputCgst = invoices.reduce((sum, inv) => sum + (inv.cgstAmount || 0), 0);
    const outputSgst = invoices.reduce((sum, inv) => sum + (inv.sgstAmount || 0), 0);
    const outputIgst = invoices.reduce((sum, inv) => sum + (inv.igstAmount || 0), 0);
    const totalOutput = outputCgst + outputSgst + outputIgst;

    // Input GST (from expenses)
    const inputGst = expenses.reduce((sum, exp) => sum + (exp.gstAmount || 0), 0);

    // Net payable
    const netPayable = totalOutput - inputGst;

    // GST Rate wise breakdown
    const gstRateBreakdown = {};
    invoices.forEach(inv => {
        inv.items.forEach(item => {
            const rate = item.gstRate || 0;
            if (!gstRateBreakdown[rate]) {
                gstRateBreakdown[rate] = { taxable: 0, gst: 0 };
            }
            gstRateBreakdown[rate].taxable += item.taxable || 0;
            gstRateBreakdown[rate].gst += item.gstAmount || 0;
        });
    });

    const reportContent = document.getElementById('reportContent');
    reportContent.innerHTML = `
        <div class="report-container">
            <div class="report-header">
                <h2><i class="fas fa-balance-scale"></i> GST Report</h2>
                <p>${dateFrom && dateTo ? `${formatDate(dateFrom)} to ${formatDate(dateTo)}` : 'All Time'}</p>
            </div>

            <div class="report-summary">
                <div class="summary-card">
                    <div class="summary-icon" style="background: #dcfce7;"><i class="fas fa-arrow-up" style="color: #16a34a;"></i></div>
                    <div class="summary-info">
                        <span>Output GST</span>
                        <strong>${formatCurrency(totalOutput)}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: #fee2e2;"><i class="fas fa-arrow-down" style="color: #dc2626;"></i></div>
                    <div class="summary-info">
                        <span>Input GST</span>
                        <strong>${formatCurrency(inputGst)}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: ${netPayable >= 0 ? '#dbeafe' : '#dcfce7'};"><i class="fas fa-calculator" style="color: ${netPayable >= 0 ? '#2563eb' : '#16a34a'};"></i></div>
                    <div class="summary-info">
                        <span>${netPayable >= 0 ? 'Net Payable' : 'Net Credit'}</span>
                        <strong>${formatCurrency(Math.abs(netPayable))}</strong>
                    </div>
                </div>
            </div>

            <div class="report-grid">
                <div class="report-box">
                    <h4>Output GST Breakdown</h4>
                    <table class="report-table">
                        <tr><td>CGST</td><td>${formatCurrency(outputCgst)}</td></tr>
                        <tr><td>SGST</td><td>${formatCurrency(outputSgst)}</td></tr>
                        <tr><td>IGST</td><td>${formatCurrency(outputIgst)}</td></tr>
                        <tr><td><strong>Total Output</strong></td><td><strong>${formatCurrency(totalOutput)}</strong></td></tr>
                    </table>
                </div>
                <div class="report-box">
                    <h4>GST Rate Summary</h4>
                    <table class="report-table">
                        ${Object.entries(gstRateBreakdown).sort((a, b) => parseFloat(a[0]) - parseFloat(b[0])).map(([rate, data]) => `
                            <tr><td>GST ${rate}%</td><td>Taxable: ${formatCurrency(data.taxable)}<br>GST: ${formatCurrency(data.gst)}</td></tr>
                        `).join('') || '<tr><td colspan="2">No data</td></tr>'}
                    </table>
                </div>
            </div>

            <div class="report-box" style="margin-top: 20px;">
                <h4>GST Liability Calculation</h4>
                <table class="report-table" style="width: 100%;">
                    <tr style="background: #f0f9ff;">
                        <td style="width: 60%;"><strong>Total Output GST (Sales)</strong></td>
                        <td style="text-align: right;"><strong>${formatCurrency(totalOutput)}</strong></td>
                    </tr>
                    <tr>
                        <td>Less: Input GST (Purchases/Expenses)</td>
                        <td style="text-align: right; color: #dc2626;">- ${formatCurrency(inputGst)}</td>
                    </tr>
                    <tr style="background: ${netPayable >= 0 ? '#dcfce7' : '#fee2e2'};">
                        <td><strong>${netPayable >= 0 ? 'Net GST Payable' : 'Net GST Credit (Carry Forward)'}</strong></td>
                        <td style="text-align: right;"><strong>${formatCurrency(Math.abs(netPayable))}</strong></td>
                    </tr>
                </table>
            </div>
        </div>
    `;

    document.getElementById('reportModal').classList.add('active');
    logActivity('REPORT_GENERATE', 'GST Report generated');
}

function generateCustomerReport() {
    const customers = getFromStorage(APP_CONFIG.storageKeys.customers, []);
    const invoices = getFromStorage(APP_CONFIG.storageKeys.invoices, []);

    // Calculate customer-wise sales
    const customerSales = {};
    invoices.forEach(inv => {
        const custName = inv.customerName;
        if (!customerSales[custName]) {
            customerSales[custName] = { count: 0, total: 0, lastInvoice: null };
        }
        customerSales[custName].count++;
        customerSales[custName].total += inv.grandTotal || 0;
        if (!customerSales[custName].lastInvoice || inv.invoiceDate > customerSales[custName].lastInvoice) {
            customerSales[custName].lastInvoice = inv.invoiceDate;
        }
    });

    // Sort by total sales
    const sortedCustomers = Object.entries(customerSales).sort((a, b) => b[1].total - a[1].total);

    const totalCustomers = customers.length;
    const activeCustomers = Object.keys(customerSales).length;
    const totalRevenue = Object.values(customerSales).reduce((sum, c) => sum + c.total, 0);

    const reportContent = document.getElementById('reportContent');
    reportContent.innerHTML = `
        <div class="report-container">
            <div class="report-header">
                <h2><i class="fas fa-users"></i> Customer Report</h2>
                <p>Customer Analytics & Sales Summary</p>
            </div>

            <div class="report-summary">
                <div class="summary-card">
                    <div class="summary-icon" style="background: #dbeafe;"><i class="fas fa-users" style="color: #2563eb;"></i></div>
                    <div class="summary-info">
                        <span>Total Customers</span>
                        <strong>${totalCustomers}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: #dcfce7;"><i class="fas fa-user-check" style="color: #16a34a;"></i></div>
                    <div class="summary-info">
                        <span>Active Customers</span>
                        <strong>${activeCustomers}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: #fef3c7;"><i class="fas fa-rupee-sign" style="color: #d97706;"></i></div>
                    <div class="summary-info">
                        <span>Total Revenue</span>
                        <strong>${formatCurrency(totalRevenue)}</strong>
                    </div>
                </div>
            </div>

            <div class="report-table-container">
                <h4>Customer Sales Summary (Top Customers)</h4>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Customer Name</th>
                            <th>Invoices</th>
                            <th>Total Sales</th>
                            <th>Last Invoice</th>
                            <th>Contribution</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sortedCustomers.length > 0 ? sortedCustomers.slice(0, 20).map(([name, data], index) => `
                            <tr>
                                <td style="text-align: center;">${index + 1}</td>
                                <td>${name}</td>
                                <td style="text-align: center;">${data.count}</td>
                                <td>${formatCurrency(data.total)}</td>
                                <td>${formatDate(data.lastInvoice)}</td>
                                <td>
                                    <div style="background: #e2e8f0; border-radius: 10px; height: 8px; width: 100px;">
                                        <div style="background: #1e3a5f; border-radius: 10px; height: 8px; width: ${Math.round((data.total / totalRevenue) * 100)}%;"></div>
                                    </div>
                                    <span style="font-size: 11px; color: #666;">${((data.total / totalRevenue) * 100).toFixed(1)}%</span>
                                </td>
                            </tr>
                        `).join('') : '<tr><td colspan="6" class="no-data">No customer sales data found</td></tr>'}
                    </tbody>
                </table>
            </div>

            <div class="report-table-container" style="margin-top: 20px;">
                <h4>All Registered Customers</h4>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>GSTIN</th>
                            <th>State</th>
                            <th>Phone</th>
                            <th>Email</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${customers.length > 0 ? customers.map(cust => `
                            <tr>
                                <td>${cust.name}</td>
                                <td>${cust.gstin || '-'}</td>
                                <td>${cust.state || '-'}</td>
                                <td>${cust.phone || '-'}</td>
                                <td>${cust.email || '-'}</td>
                            </tr>
                        `).join('') : '<tr><td colspan="5" class="no-data">No customers found</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('reportModal').classList.add('active');
    logActivity('REPORT_GENERATE', 'Customer Report generated');
}

function generateReceiptsPaymentsReport() {
    const dateFrom = document.getElementById('reportDateFrom')?.value || '';
    const dateTo = document.getElementById('reportDateTo')?.value || '';

    let receipts = getFromStorage(APP_CONFIG.storageKeys.receipts, []);
    let payments = getFromStorage(APP_CONFIG.storageKeys.payments, []);

    if (dateFrom) {
        receipts = receipts.filter(r => r.date >= dateFrom);
        payments = payments.filter(p => p.date >= dateFrom);
    }
    if (dateTo) {
        receipts = receipts.filter(r => r.date <= dateTo);
        payments = payments.filter(p => p.date <= dateTo);
    }

    const totalReceipts = receipts.reduce((sum, r) => sum + (r.amount || 0), 0);
    const totalPayments = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const netFlow = totalReceipts - totalPayments;

    const reportContent = document.getElementById('reportContent');
    reportContent.innerHTML = `
        <div class="report-container">
            <div class="report-header">
                <h2><i class="fas fa-exchange-alt"></i> Receipts & Payments Report</h2>
                <p>${dateFrom && dateTo ? `${formatDate(dateFrom)} to ${formatDate(dateTo)}` : 'All Time'}</p>
            </div>

            <div class="report-summary">
                <div class="summary-card">
                    <div class="summary-icon" style="background: #dcfce7;"><i class="fas fa-arrow-down" style="color: #16a34a;"></i></div>
                    <div class="summary-info">
                        <span>Total Receipts</span>
                        <strong>${formatCurrency(totalReceipts)}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: #fee2e2;"><i class="fas fa-arrow-up" style="color: #dc2626;"></i></div>
                    <div class="summary-info">
                        <span>Total Payments</span>
                        <strong>${formatCurrency(totalPayments)}</strong>
                    </div>
                </div>
                <div class="summary-card">
                    <div class="summary-icon" style="background: ${netFlow >= 0 ? '#dbeafe' : '#fecaca'};"><i class="fas fa-wallet" style="color: ${netFlow >= 0 ? '#2563eb' : '#ef4444'};"></i></div>
                    <div class="summary-info">
                        <span>Net Cash Flow</span>
                        <strong style="color: ${netFlow >= 0 ? '#16a34a' : '#dc2626'};">${formatCurrency(netFlow)}</strong>
                    </div>
                </div>
            </div>

            <div class="report-grid">
                <div class="report-table-container" style="flex: 1;">
                    <h4 style="color: #16a34a;"><i class="fas fa-arrow-down"></i> Receipts (${receipts.length})</h4>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Receipt No</th>
                                <th>Date</th>
                                <th>From</th>
                                <th>Mode</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${receipts.length > 0 ? receipts.map(r => `
                                <tr>
                                    <td>${r.receiptNo}</td>
                                    <td>${formatDate(r.date)}</td>
                                    <td>${r.receivedFrom}</td>
                                    <td>${r.mode}</td>
                                    <td style="color: #16a34a;">${formatCurrency(r.amount)}</td>
                                </tr>
                            `).join('') : '<tr><td colspan="5" class="no-data">No receipts found</td></tr>'}
                        </tbody>
                    </table>
                </div>

                <div class="report-table-container" style="flex: 1;">
                    <h4 style="color: #dc2626;"><i class="fas fa-arrow-up"></i> Payments (${payments.length})</h4>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Payment No</th>
                                <th>Date</th>
                                <th>To</th>
                                <th>Mode</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${payments.length > 0 ? payments.map(p => `
                                <tr>
                                    <td>${p.paymentNo}</td>
                                    <td>${formatDate(p.date)}</td>
                                    <td>${p.paidTo}</td>
                                    <td>${p.mode}</td>
                                    <td style="color: #dc2626;">${formatCurrency(p.amount)}</td>
                                </tr>
                            `).join('') : '<tr><td colspan="5" class="no-data">No payments found</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    document.getElementById('reportModal').classList.add('active');
    logActivity('REPORT_GENERATE', 'Receipts & Payments Report generated');
}

function closeReportModal() {
    document.getElementById('reportModal').classList.remove('active');
}

function downloadReportPdf() {
    const reportContent = document.querySelector('.report-container');
    if (!reportContent) {
        showToast('No report to download', 'warning');
        return;
    }

    const settings = getFromStorage(APP_CONFIG.storageKeys.settings, {});
    const reportTitle = document.querySelector('.report-header h2')?.textContent || 'Report';

    const opt = {
        margin: 10,
        filename: `${reportTitle.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(reportContent).save().then(() => {
        showToast('Report PDF downloaded successfully!', 'success');
    });
}

function printReport() {
    window.print();
}

function setReportDateRange(range) {
    const today = new Date();
    let fromDate, toDate;

    switch (range) {
        case 'thisMonth':
            fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
            toDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
            break;
        case 'lastMonth':
            fromDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            toDate = new Date(today.getFullYear(), today.getMonth(), 0);
            break;
        case 'thisQuarter':
            const quarter = Math.floor(today.getMonth() / 3);
            fromDate = new Date(today.getFullYear(), quarter * 3, 1);
            toDate = new Date(today.getFullYear(), quarter * 3 + 3, 0);
            break;
        case 'thisYear':
            fromDate = new Date(today.getFullYear(), 0, 1);
            toDate = new Date(today.getFullYear(), 11, 31);
            break;
        case 'lastYear':
            fromDate = new Date(today.getFullYear() - 1, 0, 1);
            toDate = new Date(today.getFullYear() - 1, 11, 31);
            break;
        default:
            return;
    }

    document.getElementById('reportDateFrom').value = fromDate.toISOString().split('T')[0];
    document.getElementById('reportDateTo').value = toDate.toISOString().split('T')[0];
    showToast(`Date range set to ${range.replace(/([A-Z])/g, ' $1').toLowerCase()}`, 'info');
}

// ===== Toggle Select All =====
function toggleSelectAll(type) {
    const checkboxes = document.querySelectorAll(`.${type}-checkbox`);
    const selectAll = document.getElementById(`selectAll${type.charAt(0).toUpperCase() + type.slice(1)}s`);

    checkboxes.forEach(cb => {
        cb.checked = selectAll.checked;
    });
}

// ===== Application Initialization =====
document.addEventListener('DOMContentLoaded', function () {
    // Initialize default user if needed
    initializeDefaultUser();

    // Check if user is already logged in
    const currentUser = getFromStorage(APP_CONFIG.storageKeys.currentUser);

    // Hide splash screen after animation
    setTimeout(() => {
        document.getElementById('splashScreen').classList.add('hidden');

        if (currentUser) {
            showMainApp();
        } else {
            showAuthScreen();
        }
    }, 2000);
});
