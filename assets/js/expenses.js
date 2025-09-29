// Expenses management for Pocheo Tracker

function loadExpensesPage() {
    if (!currentUser) return;

    const expensesPage = document.getElementById('expenses-page');

    expensesPage.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div class="flex justify-between items-center mb-8">
                <div>
                    <h2 class="text-3xl font-bold text-gray-800">Mes dépenses</h2>
                    <p class="text-gray-600 mt-1">Gérez et analysez vos transactions</p>
                </div>
                <div class="flex space-x-3">
                    <button onclick="showExpenseAnalytics()" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                        📊 Analytics
                    </button>
                    <button onclick="exportExpenses()" class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition">
                        💾 Exporter CSV
                    </button>
                </div>
            </div>

            <!-- Quick Stats -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div class="glass-effect rounded-lg p-4">
                    <div class="text-2xl font-bold text-emerald-600" id="total-expenses">0</div>
                    <div class="text-sm text-gray-600">Total dépenses</div>
                </div>
                <div class="glass-effect rounded-lg p-4">
                    <div class="text-2xl font-bold text-blue-600" id="this-month-count">0</div>
                    <div class="text-sm text-gray-600">Ce mois</div>
                </div>
                <div class="glass-effect rounded-lg p-4">
                    <div class="text-2xl font-bold text-purple-600" id="avg-amount">0</div>
                    <div class="text-sm text-gray-600">Montant moyen</div>
                </div>
                <div class="glass-effect rounded-lg p-4">
                    <div class="text-2xl font-bold text-amber-600" id="categories-count">0</div>
                    <div class="text-sm text-gray-600">Catégories utilisées</div>
                </div>
            </div>

            <!-- Advanced Filters -->
            <div class="glass-effect rounded-xl p-6 mb-6">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Filtres avancés</h3>
                
                <div class="grid grid-cols-1 md:grid-cols-6 gap-4 mb-4">
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Date début</label>
                        <input type="date" id="filter-date-start" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Date fin</label>
                        <input type="date" id="filter-date-end" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Heure début</label>
                        <input type="time" id="filter-time-start" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Heure fin</label>
                        <input type="time" id="filter-time-end" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Catégorie</label>
                        <select id="filter-category" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                            <option value="">Toutes</option>
                            ${Object.keys(config.categories).map(cat =>
        `<option value="${cat}">${config.categories[cat].icon} ${config.categories[cat].label}</option>`
    ).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Devise</label>
                        <select id="filter-currency" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                            <option value="">Toutes</option>
                            ${Object.keys(config.currencies).map(curr =>
        `<option value="${curr}">${curr} - ${config.currencies[curr].name}</option>`
    ).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Montant minimum</label>
                        <input type="number" id="filter-min-amount" placeholder="0" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Montant maximum</label>
                        <input type="number" id="filter-max-amount" placeholder="1000" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Recherche description</label>
                        <input type="text" id="filter-description" placeholder="Rechercher..." class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Trier par</label>
                        <select id="filter-sort" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm">
                            <option value="date_desc">Date (récent en premier)</option>
                            <option value="date_asc">Date (ancien en premier)</option>
                            <option value="amount_desc">Montant (élevé en premier)</option>
                            <option value="amount_asc">Montant (faible en premier)</option>
                            <option value="category">Catégorie</option>
                        </select>
                    </div>
                </div>
                
                <div class="flex flex-wrap gap-3">
                    <button onclick="applyExpenseFilters()" class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                        🔍 Filtrer
                    </button>
                    <button onclick="clearExpenseFilters()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition">
                        🗑️ Effacer filtres
                    </button>
                    <button onclick="showTimeRangeAnalysis()" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                        ⏰ Analyse temporelle
                    </button>
                    <button onclick="detectExpenseAnomalies()" class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">
                        🤖 Détecter anomalies
                    </button>
                </div>
                
                <!-- Filter Results Summary -->
                <div id="filter-results" class="hidden mt-4 border-t pt-4">
                    <h4 class="font-semibold text-gray-800 mb-3">Résultats du filtrage</h4>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="bg-blue-50 rounded-lg p-3">
                            <div class="text-lg font-bold text-blue-600" id="filtered-count">0</div>
                            <div class="text-sm text-blue-700">Dépenses trouvées</div>
                        </div>
                        <div class="bg-green-50 rounded-lg p-3">
                            <div class="text-lg font-bold text-green-600" id="filtered-total">0</div>
                            <div class="text-sm text-green-700">Total filtré</div>
                        </div>
                        <div class="bg-purple-50 rounded-lg p-3">
                            <div class="text-sm font-medium text-purple-600" id="filtered-period">-</div>
                            <div class="text-sm text-purple-700">Période sélectionnée</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Expenses List -->
            <div class="glass-effect rounded-xl overflow-hidden">
                <div class="bg-gray-50 px-6 py-3 border-b">
                    <h3 class="font-semibold text-gray-800">Liste des dépenses</h3>
                </div>
                
                <!-- Mobile view -->
                <div id="expenses-mobile" class="md:hidden"></div>
                
                <!-- Desktop view -->
                <div id="expenses-desktop" class="hidden md:block">
                    <table class="w-full">
                        <thead class="bg-gray-100">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date/Heure</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Montant</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Devise</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="expenses-table" class="bg-white divide-y divide-gray-200"></tbody>
                    </table>
                </div>
                
                <!-- Pagination -->
                <div id="expenses-pagination" class="bg-gray-50 px-6 py-3 flex justify-between items-center border-t">
                    <div class="text-sm text-gray-600">
                        Affichage de <span id="pagination-start">0</span> à <span id="pagination-end">0</span> sur <span id="pagination-total">0</span> résultats
                    </div>
                    <div class="flex space-x-2">
                        <button onclick="changePage(-1)" id="prev-page" class="px-3 py-1 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50 disabled:opacity-50" disabled>
                            ← Précédent
                        </button>
                        <button onclick="changePage(1)" id="next-page" class="px-3 py-1 bg-white border border-gray-300 rounded text-sm hover:bg-gray-50 disabled:opacity-50" disabled>
                            Suivant →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    loadExpensesList();
}

// Global variables for pagination
let currentExpensesPage = 1;
let expensesPerPage = 20;
let currentExpensesFilters = {};

function loadExpensesList(filters = {}) {
    if (!currentUser) return;

    currentExpensesFilters = filters;
    const allExpenses = api.getExpenses(currentUser.id, filters);

    // Apply additional client-side filters
    let filteredExpenses = allExpenses;

    if (filters.description) {
        filteredExpenses = filteredExpenses.filter(e =>
            (e.description || '').toLowerCase().includes(filters.description.toLowerCase())
        );
    }

    // Apply sorting
    if (filters.sort) {
        filteredExpenses = sortExpenses(filteredExpenses, filters.sort);
    }

    // Update stats
    updateExpensesStats(allExpenses);

    // Pagination
    const totalExpenses = filteredExpenses.length;
    const totalPages = Math.ceil(totalExpenses / expensesPerPage);
    const startIndex = (currentExpensesPage - 1) * expensesPerPage;
    const endIndex = startIndex + expensesPerPage;
    const pageExpenses = filteredExpenses.slice(startIndex, endIndex);

    // Update pagination info
    updatePaginationInfo(startIndex, Math.min(endIndex, totalExpenses), totalExpenses, totalPages);

    // Render expenses
    renderExpensesList(pageExpenses);

    // Show filter results if filters applied
    if (Object.keys(filters).length > 0) {
        showExpenseFilterResults(filteredExpenses, filters);
    }
}

function updateExpensesStats(expenses) {
    const monthExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.date);
        const now = new Date();
        return expenseDate.getMonth() === now.getMonth() && expenseDate.getFullYear() === now.getFullYear();
    });

    const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
    const avgAmount = expenses.length > 0 ? totalAmount / expenses.length : 0;
    const categories = [...new Set(expenses.map(e => e.category))];

    document.getElementById('total-expenses').textContent = expenses.length;
    document.getElementById('this-month-count').textContent = monthExpenses.length;
    document.getElementById('avg-amount').textContent = Math.round(avgAmount);
    document.getElementById('categories-count').textContent = categories.length;
}

function renderExpensesList(expenses) {
    const mobileContainer = document.getElementById('expenses-mobile');
    const desktopTableBody = document.getElementById('expenses-table');

    if (expenses.length === 0) {
        const emptyMessage = `
            <div class="text-center py-12">
                <div class="text-6xl mb-4">💸</div>
                <h3 class="text-lg font-medium text-gray-900 mb-2">Aucune dépense trouvée</h3>
                <p class="text-gray-500 mb-4">Aucune dépense ne correspond à vos critères de recherche</p>
                <button onclick="clearExpenseFilters()" class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                    Afficher toutes les dépenses
                </button>
            </div>
        `;
        mobileContainer.innerHTML = emptyMessage;
        desktopTableBody.innerHTML = `<tr><td colspan="6" class="px-6 py-12">${emptyMessage}</td></tr>`;
        return;
    }

    // Mobile rendering
    const mobileHtml = expenses.map(expense => `
        <div class="expense-item border-b border-gray-200 p-4">
            <div class="flex justify-between items-start mb-2">
                <div class="flex items-center gap-2">
                    <span class="text-xl">${getCategoryIcon(expense.category)}</span>
                    <div>
                        <div class="font-medium text-gray-800">${truncateText(expense.description || 'Sans description', 30)}</div>
                        <div class="text-sm text-gray-500">${formatDateTime(expense.date, expense.time)}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="font-semibold text-gray-900">${formatAmount(expense.amount, expense.currency)}</div>
                    <div class="text-xs ${getCurrencyBadgeClass(expense.currency)} px-1 py-0.5 rounded">${expense.currency}</div>
                </div>
            </div>
            <div class="flex justify-between items-center">
                <span class="${getCategoryColor(expense.category)} px-2 py-1 rounded-full text-xs">
                    ${getCategoryLabel(expense.category)}
                </span>
                <div class="flex space-x-2">
                    <button onclick="editExpense(${expense.id})" class="text-blue-600 hover:text-blue-800 text-sm">
                        ✏️ Modifier
                    </button>
                    <button onclick="deleteExpense(${expense.id})" class="text-red-600 hover:text-red-800 text-sm">
                        🗑️ Supprimer
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Desktop rendering
    const desktopHtml = expenses.map(expense => `
        <tr class="hover:bg-gray-50 transition">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div>${formatDate(expense.date)}</div>
                <div class="text-xs text-gray-500">${expense.time || '00:00'}</div>
            </td>
            <td class="px-6 py-4 text-sm text-gray-900">
                <div class="max-w-xs">
                    <div class="font-medium">${expense.description || 'Sans description'}</div>
                    <div class="text-xs text-gray-500">${getRelativeTime(expense.date)}</div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
                <span class="${getCategoryColor(expense.category)} px-2 py-1 rounded-full text-xs font-medium">
                    ${getCategoryIcon(expense.category)} ${getCategoryLabel(expense.category)}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                ${formatAmount(expense.amount, expense.currency)}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
                <span class="${getCurrencyBadgeClass(expense.currency)} px-2 py-1 rounded-full text-xs font-medium">
                    ${getCurrencyIcon(expense.currency)} ${expense.currency}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
                <div class="flex space-x-2">
                    <button onclick="editExpense(${expense.id})" class="text-blue-600 hover:text-blue-900 transition">
                        ✏️
                    </button>
                    <button onclick="deleteExpense(${expense.id})" class="text-red-600 hover:text-red-900 transition">
                        🗑️
                    </button>
                    <button onclick="duplicateExpense(${expense.id})" class="text-green-600 hover:text-green-900 transition" title="Dupliquer">
                        📋
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    mobileContainer.innerHTML = mobileHtml;
    desktopTableBody.innerHTML = desktopHtml;
}

function sortExpenses(expenses, sortBy) {
    const sorted = [...expenses];

    switch (sortBy) {
        case 'date_desc':
            return sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
        case 'date_asc':
            return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
        case 'amount_desc':
            return sorted.sort((a, b) => b.amount - a.amount);
        case 'amount_asc':
            return sorted.sort((a, b) => a.amount - b.amount);
        case 'category':
            return sorted.sort((a, b) => getCategoryLabel(a.category).localeCompare(getCategoryLabel(b.category)));
        default:
            return sorted;
    }
}

function updatePaginationInfo(start, end, total, totalPages) {
    document.getElementById('pagination-start').textContent = start + 1;
    document.getElementById('pagination-end').textContent = end;
    document.getElementById('pagination-total').textContent = total;

    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');

    prevBtn.disabled = currentExpensesPage <= 1;
    nextBtn.disabled = currentExpensesPage >= totalPages;
}

function changePage(direction) {
    const newPage = currentExpensesPage + direction;
    const totalPages = Math.ceil(api.getExpenses(currentUser.id, currentExpensesFilters).length / expensesPerPage);

    if (newPage >= 1 && newPage <= totalPages) {
        currentExpensesPage = newPage;
        loadExpensesList(currentExpensesFilters);
    }
}

function applyExpenseFilters() {
    const filters = {
        startDate: document.getElementById('filter-date-start').value,
        endDate: document.getElementById('filter-date-end').value,
        startTime: document.getElementById('filter-time-start').value,
        endTime: document.getElementById('filter-time-end').value,
        category: document.getElementById('filter-category').value,
        currency: document.getElementById('filter-currency').value,
        description: document.getElementById('filter-description').value,
        sort: document.getElementById('filter-sort').value
    };

    const minAmount = document.getElementById('filter-min-amount').value;
    const maxAmount = document.getElementById('filter-max-amount').value;

    if (minAmount) filters.minAmount = parseFloat(minAmount);
    if (maxAmount) filters.maxAmount = parseFloat(maxAmount);

    // Remove empty filters
    Object.keys(filters).forEach(key => {
        if (filters[key] === '' || filters[key] === null || filters[key] === undefined) {
            delete filters[key];
        }
    });

    currentExpensesPage = 1;
    loadExpensesList(filters);
}

function clearExpenseFilters() {
    document.getElementById('filter-date-start').value = '';
    document.getElementById('filter-date-end').value = '';
    document.getElementById('filter-time-start').value = '';
    document.getElementById('filter-time-end').value = '';
    document.getElementById('filter-category').value = '';
    document.getElementById('filter-currency').value = '';
    document.getElementById('filter-description').value = '';
    document.getElementById('filter-min-amount').value = '';
    document.getElementById('filter-max-amount').value = '';
    document.getElementById('filter-sort').value = 'date_desc';
    document.getElementById('filter-results').classList.add('hidden');

    currentExpensesPage = 1;
    loadExpensesList();
}

function showExpenseFilterResults(expenses, filters) {
    const resultsDiv = document.getElementById('filter-results');
    const countElement = document.getElementById('filtered-count');
    const totalElement = document.getElementById('filtered-total');
    const periodElement = document.getElementById('filtered-period');

    // Calculate totals by currency
    const totals = {};
    expenses.forEach(e => {
        if (!totals[e.currency]) totals[e.currency] = 0;
        totals[e.currency] += e.amount;
    });

    countElement.textContent = expenses.length;
    totalElement.innerHTML = formatCurrencyTotals(totals);

    // Build period description
    let periodDesc = '';
    if (filters.startDate && filters.endDate) {
        periodDesc += `Du ${formatDate(filters.startDate)} au ${formatDate(filters.endDate)}`;
    } else if (filters.startDate) {
        periodDesc += `À partir du ${formatDate(filters.startDate)}`;
    } else if (filters.endDate) {
        periodDesc += `Jusqu'au ${formatDate(filters.endDate)}`;
    }

    if (filters.startTime && filters.endTime) {
        periodDesc += periodDesc ? `, de ${filters.startTime} à ${filters.endTime}` : `De ${filters.startTime} à ${filters.endTime}`;
    }

    periodElement.textContent = periodDesc || 'Toutes les périodes';
    resultsDiv.classList.remove('hidden');
}

// Expense management functions
function addExpense(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    const expense = {
        amount: parseFloat(formData.get('amount')),
        currency: formData.get('currency'),
        category: formData.get('category'),
        description: formData.get('description'),
        date: formData.get('date'),
        time: formData.get('time')
    };

    try {
        api.addExpense(expense);
        showNotification('Dépense ajoutée avec succès!', 'success');
        form.reset();

        // Reset to current date and time
        const now = new Date();
        form.querySelector('[name="date"]').value = now.toISOString().split('T')[0];
        form.querySelector('[name="time"]').value = now.toTimeString().slice(0, 5);

        // Set default currency
        if (currentUser && currentUser.defaultCurrency) {
            form.querySelector('[name="currency"]').value = currentUser.defaultCurrency;
        }

        // Redirect to expenses page
        setTimeout(() => showPage('expenses'), 500);

    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function deleteExpense(id) {
    const expense = api.expenses.find(e => e.id === id);
    if (!expense) return;

    if (confirm(`Êtes-vous sûr de vouloir supprimer cette dépense?\n\n${expense.description || 'Sans description'}\n${formatAmount(expense.amount, expense.currency)}`)) {
        api.deleteExpense(id);
        loadExpensesList(currentExpensesFilters);
        showNotification('Dépense supprimée', 'info');
    }
}

function editExpense(id) {
    const expense = api.expenses.find(e => e.id === id);
    if (!expense) return;

    // Create edit modal
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 class="text-xl font-bold text-gray-800 mb-4">Modifier la dépense</h3>
            <form onsubmit="updateExpense(event, ${id})">
                <div class="space-y-4">
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Montant</label>
                        <input type="number" name="amount" step="0.01" value="${expense.amount}" required 
                               class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Description</label>
                        <textarea name="description" rows="3" 
                                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">${expense.description || ''}</textarea>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-gray-700 text-sm font-medium mb-1">Date</label>
                            <input type="date" name="date" value="${expense.date}" required
                                   class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                        </div>
                        <div>
                            <label class="block text-gray-700 text-sm font-medium mb-1">Heure</label>
                            <input type="time" name="time" value="${expense.time || ''}"
                                   class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                        </div>
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Catégorie</label>
                        <select name="category" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                            ${Object.keys(config.categories).map(cat =>
        `<option value="${cat}" ${expense.category === cat ? 'selected' : ''}>${config.categories[cat].icon} ${config.categories[cat].label}</option>`
    ).join('')}
                        </select>
                    </div>
                </div>
                <div class="flex justify-end space-x-3 mt-6">
                    <button type="button" onclick="this.closest('.fixed').remove()" 
                            class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition">
                        Annuler
                    </button>
                    <button type="submit" class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                        Sauvegarder
                    </button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);
}

function updateExpense(event, id) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const updates = {
        amount: parseFloat(formData.get('amount')),
        description: formData.get('description'),
        date: formData.get('date'),
        time: formData.get('time'),
        category: formData.get('category')
    };

    try {
        api.updateExpense(id, updates);
        event.target.closest('.fixed').remove();
        loadExpensesList(currentExpensesFilters);
        showNotification('Dépense modifiée avec succès', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function duplicateExpense(id) {
    const expense = api.expenses.find(e => e.id === id);
    if (!expense) return;

    const newExpense = {
        amount: expense.amount,
        currency: expense.currency,
        category: expense.category,
        description: `${expense.description || 'Copie'} - Copie`,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0, 5)
    };

    try {
        api.addExpense(newExpense);
        loadExpensesList(currentExpensesFilters);
        showNotification('Dépense dupliquée avec succès', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function exportExpenses() {
    if (!currentUser) return;

    const expenses = api.getExpenses(currentUser.id, currentExpensesFilters);

    if (expenses.length === 0) {
        showNotification('Aucune dépense à exporter', 'warning');
        return;
    }

    const csvData = expenses.map(expense => ({
        'Date': expense.date,
        'Heure': expense.time || '',
        'Description': expense.description || '',
        'Catégorie': getCategoryLabel(expense.category),
        'Montant': expense.amount,
        'Devise': expense.currency,
        'Créé le': new Date(expense.createdAt).toLocaleDateString('fr-FR')
    }));

    const hasFilters = Object.keys(currentExpensesFilters).length > 0;
    const filename = `pocheo_depenses${hasFilters ? '_filtrées' : ''}_${new Date().toISOString().split('T')[0]}.csv`;

    exportToCSV(csvData, filename);
    showNotification('Export réussi!', 'success');
}

function showExpenseAnalytics() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';

    const expenses = api.getExpenses(currentUser.id, currentExpensesFilters);
    const analytics = api.getExpenseAnalytics(currentUser.id, 'month');
    const anomalies = api.detectAnomalies(currentUser.id);

    modal.innerHTML = `
        <div class="bg-white rounded-xl p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center mb-6">
                <h3 class="text-2xl font-bold text-gray-800">Analytics des dépenses</h3>
                <button onclick="this.remove()" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div class="bg-blue-50 rounded-lg p-4">
                    <div class="text-2xl font-bold text-blue-600">${expenses.length}</div>
                    <div class="text-sm text-blue-700">Total transactions</div>
                </div>
                <div class="bg-green-50 rounded-lg p-4">
                    <div class="text-2xl font-bold text-green-600">${analytics.averagePerDay.toFixed(0)}</div>
                    <div class="text-sm text-green-700">Moyenne par jour</div>
                </div>
                <div class="bg-amber-50 rounded-lg p-4">
                    <div class="text-2xl font-bold text-amber-600">${anomalies.length}</div>
                    <div class="text-sm text-amber-700">Anomalies détectées</div>
                </div>
            </div>
            
            ${analytics.byCategory.length > 0 ? `
                <div class="mb-6">
                    <h4 class="font-semibold text-gray-800 mb-3">Top catégories</h4>
                    <div class="space-y-2">
                        ${analytics.byCategory.slice(0, 5).map(cat => `
                            <div class="flex justify-between items-center p-2 bg-gray-50 rounded">
                                <span>${getCategoryIcon(cat.category)} ${getCategoryLabel(cat.category)}</span>
                                <span class="font-medium">${formatAmount(cat.total, cat.currency)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
            
            <div class="flex justify-center">
                <button onclick="this.remove()" class="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                    Fermer
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

function detectExpenseAnomalies() {
    if (!currentUser) return;

    const anomalies = api.detectAnomalies(currentUser.id);

    if (anomalies.length === 0) {
        showNotification('Aucune anomalie détectée dans vos dépenses', 'success');
        return;
    }

    showAnomalies(anomalies);
}

function showTimeRangeAnalysis() {
    const startDate = document.getElementById('filter-date-start').value;
    const endDate = document.getElementById('filter-date-end').value;
    const startTime = document.getElementById('filter-time-start').value;
    const endTime = document.getElementById('filter-time-end').value;

    if (!startDate || !endDate) {
        showNotification('Veuillez sélectionner une plage de dates pour l\'analyse', 'warning');
        return;
    }

    const filters = { startDate, endDate };
    if (startTime) filters.startTime = startTime;
    if (endTime) filters.endTime = endTime;

    const expenses = api.getExpenses(currentUser.id, filters);

    if (expenses.length === 0) {
        showNotification('Aucune dépense trouvée dans cette plage', 'info');
        return;
    }

    createTimeAnalysisModal(expenses, filters);
}

function createTimeAnalysisModal(expenses, filters) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';

    const analytics = {
        totalAmount: expenses.reduce((sum, e) => sum + e.amount, 0),
        avgAmount: expenses.reduce((sum, e) => sum + e.amount, 0) / expenses.length,
        byCategory: groupBy(expenses, 'category'),
        byCurrency: groupBy(expenses, 'currency'),
        byHour: {}
    };

    // Group by hour
    expenses.forEach(e => {
        const hour = (e.time || '00:00').split(':')[0];
        if (!analytics.byHour[hour]) analytics.byHour[hour] = [];
        analytics.byHour[hour].push(e);
    });

    modal.innerHTML = `
        <div class="bg-white rounded-xl p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center mb-6">
                <h3 class="text-2xl font-bold text-gray-800">Analyse temporelle détaillée</h3>
                <button onclick="this.remove()" class="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div class="bg-blue-50 rounded-lg p-4">
                    <h4 class="font-semibold text-blue-800 mb-3">Résumé de la période</h4>
                    <div class="space-y-2">
                        <p><strong>Période:</strong> ${formatDate(filters.startDate)} au ${formatDate(filters.endDate)}</p>
                        <p><strong>Nombre de dépenses:</strong> ${expenses.length}</p>
                        <p><strong>Montant total:</strong> ${formatAmount(analytics.totalAmount, expenses[0]?.currency || 'XOF')}</p>
                        <p><strong>Moyenne par transaction:</strong> ${formatAmount(analytics.avgAmount, expenses[0]?.currency || 'XOF')}</p>
                    </div>
                </div>
                
                <div class="bg-green-50 rounded-lg p-4">
                    <h4 class="font-semibold text-green-800 mb-3">Répartition par heure</h4>
                    <div class="grid grid-cols-6 gap-1">
                        ${Object.keys(analytics.byHour).sort().map(hour => `
                            <div class="text-center bg-white rounded p-1">
                                <div class="text-xs font-bold">${hour}h</div>
                                <div class="text-xs">${analytics.byHour[hour].length}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            
            <div class="flex justify-center">
                <button onclick="this.remove()" class="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                    Fermer
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

// Auto-load expenses page when needed
function showExpensesPage() {
    loadExpensesPage();
}