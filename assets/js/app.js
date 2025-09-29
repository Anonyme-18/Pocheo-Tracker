// Enregistre les modifications du profil utilisateur
function saveProfile(event) {
    event.preventDefault();
    const name = document.getElementById('profile-name').value.trim();
    const currency = document.getElementById('profile-currency') ? document.getElementById('profile-currency').value : document.getElementById('default-currency').value;
    let currentUser = null;
    try {
        currentUser = JSON.parse(localStorage.getItem(config.storage.currentUser));
    } catch (e) { }
    if (!currentUser) return showNotification('Utilisateur non trouvé', 'error');
    currentUser.name = name;
    currentUser.defaultCurrency = currency;
    localStorage.setItem(config.storage.currentUser, JSON.stringify(currentUser));
    showNotification('Modifications enregistrées !', 'success');
    loadProfilePage();
}

// Supprime le compte utilisateur
function deleteAccount() {
    if (!confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) return;
    let currentUser = null;
    try {
        currentUser = JSON.parse(localStorage.getItem(config.storage.currentUser));
    } catch (e) { }
    if (!currentUser) return showNotification('Utilisateur non trouvé', 'error');
    // Supprime l'utilisateur de la base locale
    api.users = api.users.filter(u => u.id !== currentUser.id);
    // Supprime ses dépenses et budgets
    api.expenses = api.expenses.filter(e => e.userId !== currentUser.id);
    api.budgets = api.budgets.filter(b => b.userId !== currentUser.id);
    localStorage.removeItem(config.storage.currentUser);
    showNotification('Compte supprimé avec succès.', 'success');
    logout();
}
// Responsive navbar menu toggle
function toggleNavbarMenu() {
    const links = document.querySelector('.navbar-links');
    if (links) {
        links.classList.toggle('open');
    }
}
// Main application file for Pocheo Tracker

// Global state
let currentPage = 'dashboard';

// Page navigation system
function showPage(page) {
    hideAllPages();
    currentPage = page;

    document.getElementById('navbar').classList.remove('hidden');

    // Vérification admin
    // Récupère l'utilisateur courant depuis localStorage
    let currentUser = null;
    try {
        currentUser = JSON.parse(localStorage.getItem(config.storage.currentUser));
    } catch (e) { }
    const isAdmin = currentUser && currentUser.email === 'admin@pocheo.com';
    // Affichage du bouton admin
    const adminBtn = document.getElementById('admin-btn');
    if (adminBtn) {
        adminBtn.style.display = isAdmin ? 'inline-block' : 'none';
    }
    // Toujours masquer la section admin sauf pour l'admin
    const adminSection = document.getElementById('admin-dashboard');
    if (adminSection) {
        adminSection.classList.add('hidden');
    }
    switch (page) {
        case 'dashboard':
            document.getElementById('dashboard-page').classList.remove('hidden');
            loadDashboard();
            break;
        case 'expenses':
            document.getElementById('expenses-page').classList.remove('hidden');
            loadExpensesPage();
            break;
        case 'add-expense':
            document.getElementById('add-expense-page').classList.remove('hidden');
            loadAddExpensePage();
            break;
        case 'budget':
            document.getElementById('budget-page').classList.remove('hidden');
            loadBudgetPage();
            break;
        case 'profile':
            document.getElementById('profile-page').classList.remove('hidden');
            loadProfilePage();
            break;
        case 'admin':
            if (isAdmin) {
                adminSection.classList.remove('hidden');
                loadAdminDashboard();
            } else {
                alert('Accès réservé à l’administrateur.');
                showPage('dashboard');
            }
            break;
        default:
            showPage('dashboard');
    }
    // Dashboard admin : tri et export Excel
    function loadAdminDashboard() {
        const adminInfo = document.getElementById('admin-db-info');
        let html = '';
        // Nettoyage des données demo
        // Trouver tous les IDs des utilisateurs demo
        // Filtrage strict pour exclure tout utilisateur ou donnée demo
        const demoUserIds = api.users.filter(u => u.name.toLowerCase().includes('demo') || u.email.toLowerCase().includes('demo')).map(u => u.id);
        const usersFiltered = api.users.filter(u => !demoUserIds.includes(u.id));
        const expensesFiltered = api.expenses.filter(e => !demoUserIds.includes(e.userId));
        const budgetsFiltered = api.budgets.filter(b => !demoUserIds.includes(b.userId));

        // Utilisateurs
        html += '<h3 class="text-xl font-bold mb-2">Utilisateurs</h3>';
        html += '<button type="button" id="export-users-btn" class="mb-2 px-3 py-1 bg-emerald-700 text-white rounded">Exporter Excel</button>';
        html += '<table id="admin-users-table" class="w-full mb-6 text-sm"><thead><tr>';
        html += '<th onclick="sortAdminTable(\'admin-users-table\',0)">Nom</th>';
        html += '<th onclick="sortAdminTable(\'admin-users-table\',1)">Email</th>';
        html += '<th onclick="sortAdminTable(\'admin-users-table\',2)">Devise</th>';
        html += '<th onclick="sortAdminTable(\'admin-users-table\',3)">Créé le</th>';
        html += '</tr></thead><tbody>';
        usersFiltered.forEach(u => {
            html += `<tr><td>${u.name}</td><td>${u.email}</td><td>${u.defaultCurrency}</td><td>${new Date(u.createdAt).toLocaleDateString()}</td></tr>`;
        });
        html += '</tbody></table>';
        // Dépenses
        html += '<h3 class="text-xl font-bold mb-2">Dépenses</h3>';
        html += '<button type="button" id="export-expenses-btn" class="mb-2 px-3 py-1 bg-emerald-700 text-white rounded">Exporter Excel</button>';
        html += '<table id="admin-expenses-table" class="w-full mb-6 text-sm"><thead><tr>';
        html += '<th onclick="sortAdminTable(\'admin-expenses-table\',0)">Utilisateur</th>';
        html += '<th onclick="sortAdminTable(\'admin-expenses-table\',1)">Montant</th>';
        html += '<th onclick="sortAdminTable(\'admin-expenses-table\',2)">Devise</th>';
        html += '<th onclick="sortAdminTable(\'admin-expenses-table\',3)">Catégorie</th>';
        html += '<th onclick="sortAdminTable(\'admin-expenses-table\',4)">Description</th>';
        html += '<th onclick="sortAdminTable(\'admin-expenses-table\',5)">Date</th>';
        html += '</tr></thead><tbody>';
        expensesFiltered.forEach(e => {
            const user = usersFiltered.find(u => u.id === e.userId);
            html += `<tr><td>${user ? user.name : 'Inconnu'}</td><td>${e.amount}</td><td>${e.currency}</td><td>${e.category}</td><td>${e.description}</td><td>${e.date || ''}</td></tr>`;
        });
        html += '</tbody></table>';
        // Budgets
        html += '<h3 class="text-xl font-bold mb-2">Budgets</h3>';
        html += '<button type="button" id="export-budgets-btn" class="mb-2 px-3 py-1 bg-emerald-700 text-white rounded">Exporter Excel</button>';
        html += '<table id="admin-budgets-table" class="w-full mb-6 text-sm"><thead><tr>';
        html += '<th onclick="sortAdminTable(\'admin-budgets-table\',0)">Utilisateur</th>';
        html += '<th onclick="sortAdminTable(\'admin-budgets-table\',1)">Catégorie</th>';
        html += '<th onclick="sortAdminTable(\'admin-budgets-table\',2)">Montant</th>';
        html += '<th onclick="sortAdminTable(\'admin-budgets-table\',3)">Devise</th>';
        html += '<th onclick="sortAdminTable(\'admin-budgets-table\',4)">Période</th>';
        html += '</tr></thead><tbody>';
        budgetsFiltered.forEach(b => {
            const user = usersFiltered.find(u => u.id === b.userId);
            html += `<tr><td>${user ? user.name : 'Inconnu'}</td><td>${b.category}</td><td>${b.amount}</td><td>${b.currency}</td><td>${b.period}</td></tr>`;
        });
        html += '</tbody></table>';
        adminInfo.innerHTML = html;

        // Ajout des listeners pour l'export
        document.getElementById('export-users-btn').addEventListener('click', function () { exportAdminTable('users'); });
        document.getElementById('export-expenses-btn').addEventListener('click', function () { exportAdminTable('expenses'); });
        document.getElementById('export-budgets-btn').addEventListener('click', function () { exportAdminTable('budgets'); });
    }
    function sortAdminTable(tableId, colIdx) {
        const table = document.getElementById(tableId);
        if (!table) return;
        const tbody = table.tBodies[0];
        const rows = Array.from(tbody.rows);
        const sorted = rows.sort((a, b) => {
            const va = a.cells[colIdx].textContent.trim();
            const vb = b.cells[colIdx].textContent.trim();
            if (!isNaN(va) && !isNaN(vb)) return parseFloat(va) - parseFloat(vb);
            return va.localeCompare(vb);
        });
        sorted.forEach(row => tbody.appendChild(row));
    }
    function exportAdminTable(type) {
        let data = [];
        let headers = [];
        if (type === 'users') {
            headers = ['Nom', 'Email', 'Devise', 'Créé le'];
            data = api.users.map(u => [u.name, u.email, u.defaultCurrency, new Date(u.createdAt).toLocaleDateString()]);
        } else if (type === 'expenses') {
            headers = ['Utilisateur', 'Montant', 'Devise', 'Catégorie', 'Description', 'Date'];
            data = api.expenses.map(e => {
                const user = api.users.find(u => u.id === e.userId);
                return [user ? user.name : 'Inconnu', e.amount, e.currency, e.category, e.description, e.date || ''];
            });
        } else if (type === 'budgets') {
            headers = ['Utilisateur', 'Catégorie', 'Montant', 'Devise', 'Période'];
            data = api.budgets.map(b => {
                const user = api.users.find(u => u.id === b.userId);
                return [user ? user.name : 'Inconnu', b.category, b.amount, b.currency, b.period];
            });
        }
        if (typeof XLSX === 'undefined') {
            alert('La librairie XLSX n\'est pas chargée.');
            return;
        }
        const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, type);
        XLSX.writeFile(wb, `admin_${type}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    }

    // Update URL without page reload
    history.pushState({ page }, '', `#${page}`);
}

function hideAllPages() {
    const pages = ['login', 'register', 'dashboard', 'expenses', 'add-expense', 'budget', 'profile'];
    pages.forEach(page => {
        const element = document.getElementById(`${page}-page`);
        if (element) {
            element.classList.add('hidden');
        }
    });
}

function loadAddExpensePage() {
    const addExpensePage = document.getElementById('add-expense-page');

    addExpensePage.innerHTML = `
        <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div class="flex justify-between items-center mb-8">
                <div>
                    <h2 class="text-3xl font-bold text-gray-800">Nouvelle dépense</h2>
                    <p class="text-gray-600 mt-1">Enregistrez rapidement vos transactions</p>
                </div>
                <button onclick="showPage('expenses')" class="text-gray-500 hover:text-gray-700">
                    ← Retour aux dépenses
                </button>
            </div>
            
            <!-- Quick Actions -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <button onclick="fillQuickExpense('transport', 'Taxi', 15)" class="glass-effect rounded-lg p-4 text-left hover:shadow-md transition group">
                    <div class="flex items-center gap-2">
                        <span class="text-xl">🚗</span>
                        <div>
                            <div class="font-medium group-hover:text-emerald-600">Transport rapide</div>
                            <div class="text-sm text-gray-500">Taxi, bus, essence...</div>
                        </div>
                    </div>
                </button>
                
                <button onclick="fillQuickExpense('alimentation', 'Repas', 25)" class="glass-effect rounded-lg p-4 text-left hover:shadow-md transition group">
                    <div class="flex items-center gap-2">
                        <span class="text-xl">🍔</span>
                        <div>
                            <div class="font-medium group-hover:text-emerald-600">Repas rapide</div>
                            <div class="text-sm text-gray-500">Restaurant, café...</div>
                        </div>
                    </div>
                </button>
                
                <button onclick="fillQuickExpense('loisirs', 'Sortie', 30)" class="glass-effect rounded-lg p-4 text-left hover:shadow-md transition group">
                    <div class="flex items-center gap-2">
                        <span class="text-xl">🎮</span>
                        <div>
                            <div class="font-medium group-hover:text-emerald-600">Loisir rapide</div>
                            <div class="text-sm text-gray-500">Cinéma, jeux...</div>
                        </div>
                    </div>
                </button>
            </div>
            
            <div class="glass-effect rounded-xl p-6">
                <form onsubmit="addExpense(event)" id="expense-form">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label class="block text-gray-700 text-sm font-medium mb-2">Montant *</label>
                            <input type="number" name="amount" id="expense-amount" step="0.01" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition" 
                                   placeholder="0.00">
                        </div>
                        <div>
                            <label class="block text-gray-700 text-sm font-medium mb-2">Devise</label>
                            <select name="currency" id="expense-currency" required 
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition">
                                ${Object.keys(config.currencies).map(curr =>
        `<option value="${curr}" ${curr === currentUser?.defaultCurrency ? 'selected' : ''}>${config.currencies[curr].symbol} ${config.currencies[curr].name}</option>`
    ).join('')}
                            </select>
                        </div>
                    </div>
                    
                    <div class="mb-4">
                        <label class="block text-gray-700 text-sm font-medium mb-2">Catégorie *</label>
                        <select name="category" id="expense-category" required 
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition">
                            <option value="">Sélectionner une catégorie</option>
                            ${Object.keys(config.categories).map(cat =>
        `<option value="${cat}">${config.categories[cat].icon} ${config.categories[cat].label}</option>`
    ).join('')}
                        </select>
                        <div id="category-suggestion" class="hidden mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
                            <p class="text-blue-800 text-sm">🤖 Suggestion IA: <span id="suggested-category"></span></p>
                        </div>
                    </div>
                    
                    <div class="mb-4">
                        <label class="block text-gray-700 text-sm font-medium mb-2">Description</label>
                        <textarea name="description" id="expense-description" rows="3" 
                                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition" 
                                  placeholder="Description de la dépense..."></textarea>
                        <p class="text-xs text-gray-500 mt-1">💡 Soyez descriptif pour une catégorisation automatique précise</p>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div>
                            <label class="block text-gray-700 text-sm font-medium mb-2">Date *</label>
                            <input type="date" name="date" id="expense-date" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition">
                        </div>
                        <div>
                            <label class="block text-gray-700 text-sm font-medium mb-2">Heure</label>
                            <input type="time" name="time" id="expense-time" 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition">
                        </div>
                    </div>
                    
                    <!-- Budget Impact Preview -->
                    <div id="budget-impact" class="hidden mb-6 p-4 border border-blue-200 bg-blue-50 rounded-lg">
                        <h4 class="font-medium text-blue-800 mb-2">Impact sur le budget</h4>
                        <div id="budget-impact-content"></div>
                    </div>
                    
                    <div class="flex gap-4">
                        <button type="submit" class="flex-1 bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition font-medium flex items-center justify-center gap-2">
                            <span>💾</span>
                            Enregistrer la dépense
                        </button>
                        <button type="button" onclick="showPage('dashboard')" class="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition font-medium">
                            Annuler
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    // Set default values
    const now = new Date();
    document.getElementById('expense-date').value = now.toISOString().split('T')[0];
    document.getElementById('expense-time').value = now.toTimeString().slice(0, 5);

    // Set up auto-categorization
    const descriptionField = document.getElementById('expense-description');
    const categoryField = document.getElementById('expense-category');

    descriptionField.addEventListener('input', debounce(async () => {
        if (descriptionField.value.length >= 3) {
            try {
                const result = await aiService.categorizeExpense(descriptionField.value);
                if (result.confidence >= 0.7) {
                    document.getElementById('suggested-category').textContent = getCategoryLabel(result.category);
                    document.getElementById('category-suggestion').classList.remove('hidden');

                    // Auto-select if confidence is very high
                    if (result.confidence >= 0.9) {
                        categoryField.value = result.category;
                    }
                }
            } catch (error) {
                console.warn('Auto-categorization failed:', error);
            }
        } else {
            document.getElementById('category-suggestion').classList.add('hidden');
        }
    }, 500));

    // Budget impact preview
    const amountField = document.getElementById('expense-amount');
    [amountField, categoryField, document.getElementById('expense-currency')].forEach(field => {
        field.addEventListener('change', updateBudgetImpactPreview);
    });
}

function loadProfilePage() {
    const profilePage = document.getElementById('profile-page');

    profilePage.innerHTML = `
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h2 class="text-3xl font-bold text-gray-800 mb-8">Profil utilisateur</h2>
            
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Profile Info -->
                <div class="lg:col-span-1">
                    <div class="glass-effect rounded-xl p-6 text-center">
                        <div class="profile-upload-container mb-4">
                            <img id="profile-picture" src="${currentUser?.profilePicture || 'assets/images/default-avatar.png'}" 
                                 alt="Photo de profil" class="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white shadow-lg">
                            <div class="profile-upload-overlay">
                                <span class="text-white text-sm">📷</span>
                                <input type="file" id="profile-picture-input" accept="image/*" class="hidden">
                            </div>
                        </div>
                        <h3 class="text-xl font-bold text-gray-800 mb-1">${currentUser?.name || 'Utilisateur'}</h3>
                        <p class="text-gray-600 mb-4">${currentUser?.email || ''}</p>
                        <p class="text-sm text-gray-500">Membre depuis ${currentUser ? formatDate(currentUser.createdAt.split('T')[0]) : ''}</p>
                    </div>
                </div>
                
                <!-- Profile Settings -->
                <div class="lg:col-span-2 space-y-6">
                    <!-- Personal Information -->
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Informations personnelles</h3>
                        <form id="profile-form" onsubmit="saveProfile(event)">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-gray-700 text-sm font-medium mb-2">Nom</label>
                                    <input type="text" id="profile-name" value="${currentUser?.name || ''}" required 
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                                </div>
                                <div>
                                    <label class="block text-gray-700 text-sm font-medium mb-2">Email</label>
                                    <input type="email" id="profile-email" value="${currentUser?.email || ''}" required 
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                                </div>
                            </div>
                            <button type="submit" class="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                                Enregistrer les modifications
                            </button>
                        </form>
                        <button onclick="deleteAccount()" class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition w-full">Supprimer le compte</button>
                        </form>
                    </div>
                    
                    <!-- Preferences -->
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Préférences</h3>
                        <div class="space-y-4">
                            <div>
                                <label class="block text-gray-700 text-sm font-medium mb-2">Devise par défaut</label>
                                <select id="default-currency" onchange="updateDefaultCurrency()" 
                                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                                    ${Object.keys(config.currencies).map(curr =>
        `<option value="${curr}" ${curr === currentUser?.defaultCurrency ? 'selected' : ''}>${config.currencies[curr].symbol} ${config.currencies[curr].name}</option>`
    ).join('')}
                                </select>
                            </div>
                            
                            <div class="flex items-center justify-between py-2">
                                <div>
                                    <label class="text-gray-700 font-medium">Assistant IA</label>
                                    <p class="text-sm text-gray-500">Conseils et catégorisation automatique</p>
                                </div>
                                <div class="toggle-switch ${currentUser?.preferences?.aiCoaching ? 'active' : ''}" onclick="toggleAICoaching()">
                                </div>
                            </div>
                            
                            <div class="flex items-center justify-between py-2">
                                <div>
                                    <label class="text-gray-700 font-medium">Notifications</label>
                                    <p class="text-sm text-gray-500">Alertes budgétaires et rappels</p>
                                </div>
                                <div class="toggle-switch ${currentUser?.preferences?.notifications ? 'active' : ''}" onclick="toggleNotifications()">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Statistics -->
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Vos statistiques</h3>
                        <div id="user-statistics" class="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <!-- Statistics will be loaded here -->
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Load user statistics
    loadUserStatistics();

    // Set up profile picture upload
    const uploadInput = document.getElementById('profile-picture-input');
    const uploadContainer = document.querySelector('.profile-upload-overlay');

    uploadContainer.addEventListener('click', () => uploadInput.click());
    uploadInput.addEventListener('change', handleProfilePictureUpload);
}

// Utility functions
function fillQuickExpense(category, description, amount) {
    document.getElementById('expense-category').value = category;
    document.getElementById('expense-description').value = description;
    document.getElementById('expense-amount').value = amount;
    updateBudgetImpactPreview();
}

function updateBudgetImpactPreview() {
    const amount = parseFloat(document.getElementById('expense-amount').value);
    const category = document.getElementById('expense-category').value;
    const currency = document.getElementById('expense-currency').value;

    if (!amount || !category || !currency) {
        document.getElementById('budget-impact').classList.add('hidden');
        return;
    }

    const budgets = api.getBudgets(currentUser.id);
    const relevantBudget = budgets.find(b => b.category === category && b.currency === currency);

    if (!relevantBudget) {
        document.getElementById('budget-impact').classList.add('hidden');
        return;
    }

    const currentUsage = api.getBudgetUsage(currentUser.id, category, currency);
    const newSpent = currentUsage.spent + amount;
    const newPercentage = (newSpent / relevantBudget.amount) * 100;

    const impactContent = document.getElementById('budget-impact-content');
    const willExceed = newSpent > relevantBudget.amount;

    impactContent.innerHTML = `
        <div class="flex justify-between items-center">
            <span class="text-sm">Budget ${getCategoryLabel(category)}:</span>
            <span class="font-medium">${currentUsage.percentage.toFixed(1)}% → ${newPercentage.toFixed(1)}%</span>
        </div>
        ${willExceed ? `
            <div class="mt-2 p-2 bg-red-100 border border-red-200 rounded">
                <p class="text-red-800 text-xs">⚠️ Cette dépense dépasserait votre budget de ${formatAmount(newSpent - relevantBudget.amount, currency)}</p>
            </div>
        ` : newPercentage > 80 ? `
            <div class="mt-2 p-2 bg-amber-100 border border-amber-200 rounded">
                <p class="text-amber-800 text-xs">⚠️ Vous atteindriez ${newPercentage.toFixed(1)}% de votre budget</p>
            </div>
        ` : `
            <div class="mt-2 p-2 bg-green-100 border border-green-200 rounded">
                <p class="text-green-800 text-xs">✅ Dépense dans les limites du budget</p>
            </div>
        `}
    `;

    document.getElementById('budget-impact').classList.remove('hidden');
}

async function handleProfilePictureUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const updatedUser = await uploadProfilePicture(file);
        document.getElementById('profile-picture').src = updatedUser.profilePicture;
        showNotification('Photo de profil mise à jour!', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function updateProfile(event) {
    event.preventDefault();

    const name = document.getElementById('profile-name').value;
    const email = document.getElementById('profile-email').value;

    try {
        updateUserProfile({ name, email });
        showNotification('Profil mis à jour avec succès!', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function loadUserStatistics() {
    if (!currentUser) return;

    const expenses = api.getExpenses(currentUser.id);
    const budgets = api.getBudgets(currentUser.id);
    const goals = api.getGoals(currentUser.id);

    const stats = {
        totalExpenses: expenses.length,
        totalBudgets: budgets.length,
        totalGoals: goals.length,
        completedGoals: goals.filter(g => g.isCompleted).length
    };

    const container = document.getElementById('user-statistics');
    container.innerHTML = `
        <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">${stats.totalExpenses}</div>
            <div class="text-xs text-gray-500">Dépenses</div>
        </div>
        <div class="text-center">
            <div class="text-2xl font-bold text-green-600">${stats.totalBudgets}</div>
            <div class="text-xs text-gray-500">Budgets</div>
        </div>
        <div class="text-center">
            <div class="text-2xl font-bold text-purple-600">${stats.totalGoals}</div>
            <div class="text-xs text-gray-500">Objectifs</div>
        </div>
        <div class="text-center">
            <div class="text-2xl font-bold text-amber-600">${stats.completedGoals}</div>
            <div class="text-xs text-gray-500">Atteints</div>
        </div>
    `;
}

function toggleAICoaching() {
    const toggle = event.currentTarget;
    const isActive = toggle.classList.contains('active');

    toggle.classList.toggle('active');

    const newPreferences = {
        ...currentUser.preferences,
        aiCoaching: !isActive
    };

    try {
        updateUserProfile({ preferences: newPreferences });
        showNotification(`Assistant IA ${!isActive ? 'activé' : 'désactivé'}`, 'success');
    } catch (error) {
        toggle.classList.toggle('active'); // Revert on error
        showNotification(error.message, 'error');
    }
}

function toggleNotifications() {
    const toggle = event.currentTarget;
    const isActive = toggle.classList.contains('active');

    toggle.classList.toggle('active');

    const newPreferences = {
        ...currentUser.preferences,
        notifications: !isActive
    };

    try {
        updateUserProfile({ preferences: newPreferences });
        showNotification(`Notifications ${!isActive ? 'activées' : 'désactivées'}`, 'success');
    } catch (error) {
        toggle.classList.toggle('active'); // Revert on error
        showNotification(error.message, 'error');
    }
}

// Handle browser back/forward navigation
window.addEventListener('popstate', (event) => {
    if (event.state && event.state.page) {
        showPage(event.state.page);
    }
});

// Handle hash changes for direct navigation
window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1);
    if (hash && hash !== currentPage) {
        showPage(hash);
    }
});

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    // Initialize authentication
    initAuth();

    // Handle initial hash
    const hash = window.location.hash.slice(1);
    if (hash && currentUser) {
        showPage(hash);
    }

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'n':
                    e.preventDefault();
                    if (currentUser) showPage('add-expense');
                    break;
                case 'd':
                    e.preventDefault();
                    if (currentUser) showPage('dashboard');
                    break;
                case 'e':
                    e.preventDefault();
                    if (currentUser) showPage('expenses');
                    break;
            }
        }
    });

    // Add service worker for offline functionality (if available)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(() => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed:', err));
    }
});

// Export for use in other modules
window.PocheoApp = {
    showPage,
    currentUser: () => currentUser,
    api: () => api,
    aiService: () => aiService
};