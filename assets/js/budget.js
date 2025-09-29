// Budget and Goals management for Pocheo Tracker

function loadBudgetPage() {
    if (!currentUser) return;

    const budgetPage = document.getElementById('budget-page');

    budgetPage.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div class="flex justify-between items-center mb-8">
                <div>
                    <h2 class="text-3xl font-bold text-gray-800">Budgets & Objectifs</h2>
                    <p class="text-gray-600 mt-1">Gérez vos budgets et suivez vos objectifs d'épargne</p>
                </div>
                <div class="flex space-x-3">
                    <button onclick="showBudgetSimulator()" class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">
                        🎯 Simulateur
                    </button>
                    <button onclick="exportBudgetData()" class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition">
                        📊 Exporter
                    </button>
                </div>
            </div>
            
            <!-- Budget Overview Cards -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Budgets actifs</h3>
                        <span class="text-2xl">📊</span>
                    </div>
                    <div class="text-3xl font-bold text-blue-600 mb-2" id="active-budgets-count">0</div>
                    <div class="text-sm text-gray-600" id="budget-status-text">Aucun budget configuré</div>
                </div>
                
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Objectifs d'épargne</h3>
                        <span class="text-2xl">🎯</span>
                    </div>
                    <div class="text-3xl font-bold text-green-600 mb-2" id="active-goals-count">0</div>
                    <div class="text-sm text-gray-600" id="goals-status-text">Aucun objectif défini</div>
                </div>
                
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Performance globale</h3>
                        <span class="text-2xl">✨</span>
                    </div>
                    <div class="text-3xl font-bold text-purple-600 mb-2" id="overall-performance">--</div>
                    <div class="text-sm text-gray-600">Respect des budgets</div>
                </div>
            </div>

            <!-- Tabs Navigation -->
            <div class="mb-6">
                <div class="border-b border-gray-200">
                    <nav class="-mb-px flex space-x-8">
                        <button onclick="showBudgetTab('budgets')" id="budgets-tab" class="py-2 px-1 border-b-2 border-emerald-500 font-medium text-sm text-emerald-600">
                            Budgets mensuels
                        </button>
                        <button onclick="showBudgetTab('goals')" id="goals-tab" class="py-2 px-1 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300">
                            Objectifs d'épargne
                        </button>
                        <button onclick="showBudgetTab('analytics')" id="analytics-tab" class="py-2 px-1 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300">
                            Analytics avancés
                        </button>
                    </nav>
                </div>
            </div>

            <!-- Budget Tab Content -->
            <div id="budgets-content" class="tab-content">
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <!-- Create Budget Form -->
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Créer un budget</h3>
                        <form onsubmit="createBudget(event)">
                            <div class="space-y-4">
                                <div>
                                    <label class="block text-gray-700 text-sm font-medium mb-1">Catégorie</label>
                                    <select name="category" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                                        ${Object.keys(config.categories).map(cat =>
        `<option value="${cat}">${config.categories[cat].icon} ${config.categories[cat].label}</option>`
    ).join('')}
                                    </select>
                                </div>
                                <div class="grid grid-cols-2 gap-3">
                                    <div>
                                        <label class="block text-gray-700 text-sm font-medium mb-1">Montant</label>
                                        <input type="number" name="amount" step="0.01" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                                    </div>
                                    <div>
                                        <label class="block text-gray-700 text-sm font-medium mb-1">Devise</label>
                                        <select name="currency" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                                            ${Object.keys(config.currencies).map(curr =>
        `<option value="${curr}" ${curr === currentUser.defaultCurrency ? 'selected' : ''}>${curr} - ${config.currencies[curr].name}</option>`
    ).join('')}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-gray-700 text-sm font-medium mb-1">Période</label>
                                    <select name="period" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                                        <option value="weekly">Hebdomadaire</option>
                                        <option value="monthly" selected>Mensuel</option>
                                        <option value="yearly">Annuel</option>
                                    </select>
                                </div>
                            </div>
                            <button type="submit" class="w-full mt-4 bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition">
                                Créer le budget
                            </button>
                        </form>
                    </div>
                    
                    <!-- Budget Chart -->
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Utilisation des budgets</h3>
                        <div class="chart-container">
                            <canvas id="budgetChart"></canvas>
                        </div>
                    </div>
                </div>
                
                <!-- Existing Budgets -->
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Mes budgets</h3>
                        <button onclick="refreshBudgetData()" class="text-sm text-gray-500 hover:text-gray-700">🔄 Actualiser</button>
                    </div>
                    <div id="budgets-list" class="space-y-4"></div>
                </div>
            </div>

            <!-- Goals Tab Content -->
            <div id="goals-content" class="tab-content hidden">
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <!-- Create Goal Form -->
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Créer un objectif d'épargne</h3>
                        <form onsubmit="createGoal(event)">
                            <div class="space-y-4">
                                <div>
                                    <label class="block text-gray-700 text-sm font-medium mb-1">Nom de l'objectif</label>
                                    <input type="text" name="name" required placeholder="Ex: Voyage en Europe" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                </div>
                                <div class="grid grid-cols-2 gap-3">
                                    <div>
                                        <label class="block text-gray-700 text-sm font-medium mb-1">Montant cible</label>
                                        <input type="number" name="targetAmount" step="0.01" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                    </div>
                                    <div>
                                        <label class="block text-gray-700 text-sm font-medium mb-1">Devise</label>
                                        <select name="currency" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                            ${Object.keys(config.currencies).map(curr =>
        `<option value="${curr}" ${curr === currentUser.defaultCurrency ? 'selected' : ''}>${curr} - ${config.currencies[curr].name}</option>`
    ).join('')}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-gray-700 text-sm font-medium mb-1">Date limite</label>
                                    <input type="date" name="deadline" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                </div>
                                <div>
                                    <label class="block text-gray-700 text-sm font-medium mb-1">Description (optionnel)</label>
                                    <textarea name="description" rows="2" placeholder="Décrivez votre objectif..." class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"></textarea>
                                </div>
                            </div>
                            <button type="submit" class="w-full mt-4 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                                Créer l'objectif
                            </button>
                        </form>
                    </div>
                    
                    <!-- Goals Progress Chart -->
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Progression des objectifs</h3>
                        <div class="chart-container">
                            <canvas id="goalsChart"></canvas>
                        </div>
                    </div>
                </div>
                
                <!-- Existing Goals -->
                <div class="glass-effect rounded-xl p-6">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Mes objectifs</h3>
                    <div id="goals-list" class="space-y-4"></div>
                </div>
            </div>

            <!-- Analytics Tab Content -->
            <div id="analytics-content" class="tab-content hidden">
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Comparaison mensuelle</h3>
                        <div class="chart-container">
                            <canvas id="monthlyComparisonChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="glass-effect rounded-xl p-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Tendances par catégorie</h3>
                        <div id="category-trends" class="space-y-3"></div>
                    </div>
                </div>
                
                <div class="glass-effect rounded-xl p-6">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Insights IA</h3>
                    <div id="budget-ai-insights" class="space-y-3"></div>
                </div>
            </div>
        </div>
    `;

    loadBudgetData();
}

let currentBudgetTab = 'budgets';

function showBudgetTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('[id$="-tab"]').forEach(tab => {
        tab.className = 'py-2 px-1 border-b-2 border-transparent font-medium text-sm text-gray-500 hover:text-gray-700 hover:border-gray-300';
    });

    // Update content visibility
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.add('hidden');
    });

    // Activate selected tab
    document.getElementById(`${tabName}-tab`).className = 'py-2 px-1 border-b-2 border-emerald-500 font-medium text-sm text-emerald-600';
    document.getElementById(`${tabName}-content`).classList.remove('hidden');

    currentBudgetTab = tabName;

    // Load tab-specific data
    if (tabName === 'goals') {
        loadGoalsData();
    } else if (tabName === 'analytics') {
        loadBudgetAnalytics();
    }
}

function loadBudgetData() {
    if (!currentUser) return;

    const budgets = api.getBudgets(currentUser.id);
    const goals = api.getGoals(currentUser.id);

    // Update overview cards
    document.getElementById('active-budgets-count').textContent = budgets.length;
    document.getElementById('active-goals-count').textContent = goals.length;

    if (budgets.length > 0) {
        document.getElementById('budget-status-text').textContent = 'Budgets configurés';

        // Calculate overall performance
        const performances = budgets.map(budget => {
            const usage = api.getBudgetUsage(currentUser.id, budget.category, budget.currency);
            return usage.percentage <= 100 ? 1 : 0;
        });
        const overallPerformance = performances.length > 0 ?
            (performances.reduce((a, b) => a + b, 0) / performances.length * 100).toFixed(0) : 0;

        document.getElementById('overall-performance').textContent = `${overallPerformance}%`;
    }

    if (goals.length > 0) {
        document.getElementById('goals-status-text').textContent = 'Objectifs actifs';
    }

    // Load budgets list
    loadBudgetsList();

    // Load charts
    loadBudgetCharts();
}

function loadBudgetsList() {
    const budgets = api.getBudgets(currentUser.id);
    const container = document.getElementById('budgets-list');

    if (budgets.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <div class="text-4xl mb-2">📊</div>
                <p class="mb-3">Aucun budget configuré</p>
                <p class="text-sm">Créez votre premier budget pour commencer le suivi</p>
            </div>
        `;
        return;
    }

    const budgetsHtml = budgets.map(budget => {
        const usage = api.getBudgetUsage(currentUser.id, budget.category, budget.currency);
        const progressColor = usage.isOverBudget ? 'bg-red-500' :
            usage.percentage > 80 ? 'bg-amber-500' : 'bg-emerald-500';

        const daysLeft = budget.period === 'monthly' ?
            new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() - new Date().getDate() :
            budget.period === 'weekly' ? 7 - new Date().getDay() : 365;

        return `
            <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                <div class="flex justify-between items-start mb-3">
                    <div class="flex items-center gap-2">
                        <span class="text-xl">${getCategoryIcon(budget.category)}</span>
                        <div>
                            <h4 class="font-medium text-gray-800">${getCategoryLabel(budget.category)}</h4>
                            <p class="text-sm text-gray-500">Budget ${budget.period === 'monthly' ? 'mensuel' : budget.period === 'weekly' ? 'hebdomadaire' : 'annuel'}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="${getCurrencyBadgeClass(budget.currency)} px-2 py-1 rounded text-xs">${budget.currency}</span>
                        <button onclick="deleteBudget(${budget.id})" class="text-red-500 hover:text-red-700 text-sm">🗑️</button>
                    </div>
                </div>
                
                <div class="mb-3">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-sm font-medium">${formatAmount(usage.spent, budget.currency)}</span>
                        <span class="text-sm font-medium">${formatAmount(budget.amount, budget.currency)}</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-3">
                        <div class="${progressColor} h-3 rounded-full transition-all duration-300" 
                             style="width: ${Math.min(100, usage.percentage)}%"></div>
                    </div>
                    <div class="flex justify-between items-center mt-1">
                        <span class="text-xs text-gray-500">${usage.percentage.toFixed(1)}% utilisé</span>
                        <span class="text-xs text-gray-500">${daysLeft}j restants</span>
                    </div>
                </div>
                
                ${usage.isOverBudget ? `
                    <div class="bg-red-50 border border-red-200 rounded p-2">
                        <p class="text-red-700 text-xs">⚠️ Budget dépassé de ${formatAmount(usage.spent - budget.amount, budget.currency)}</p>
                    </div>
                ` : usage.percentage > 80 ? `
                    <div class="bg-amber-50 border border-amber-200 rounded p-2">
                        <p class="text-amber-700 text-xs">⚠️ Attention, 80% du budget atteint</p>
                    </div>
                ` : `
                    <div class="bg-emerald-50 border border-emerald-200 rounded p-2">
                        <p class="text-emerald-700 text-xs">✅ Reste ${formatAmount(usage.remaining, budget.currency)}</p>
                    </div>
                `}
            </div>
        `;
    }).join('');

    container.innerHTML = budgetsHtml;
}

function loadGoalsData() {
    const goals = api.getGoals(currentUser.id);
    const container = document.getElementById('goals-list');

    if (goals.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <div class="text-4xl mb-2">🎯</div>
                <p class="mb-3">Aucun objectif défini</p>
                <p class="text-sm">Créez votre premier objectif d'épargne</p>
            </div>
        `;
        return;
    }

    const goalsHtml = goals.map(goal => {
        const progress = (goal.currentAmount / goal.targetAmount) * 100;
        const daysLeft = getDaysInRange(new Date().toISOString().split('T')[0], goal.deadline);
        const dailyRequired = daysLeft > 0 ? (goal.targetAmount - goal.currentAmount) / daysLeft : 0;

        return `
            <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                <div class="flex justify-between items-start mb-3">
                    <div>
                        <h4 class="font-medium text-gray-800">${goal.name}</h4>
                        <p class="text-sm text-gray-500">${goal.description || 'Aucune description'}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-xs px-2 py-1 ${goal.isCompleted ? 'bg-green-100 text-green-800' : daysLeft < 0 ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'} rounded-full">
                            ${goal.isCompleted ? 'Terminé' : daysLeft < 0 ? 'Expiré' : `${daysLeft}j restants`}
                        </span>
                        <button onclick="deleteGoal(${goal.id})" class="text-red-500 hover:text-red-700 text-sm">🗑️</button>
                    </div>
                </div>
                
                <div class="mb-3">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-sm font-medium">${formatAmount(goal.currentAmount, goal.currency)}</span>
                        <span class="text-sm font-medium">${formatAmount(goal.targetAmount, goal.currency)}</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-3 goal-progress">
                        <div class="bg-blue-500 h-3 rounded-full transition-all duration-500" 
                             style="width: ${Math.min(100, progress)}%"></div>
                    </div>
                    <div class="flex justify-between items-center mt-1">
                        <span class="text-xs text-gray-500">${progress.toFixed(1)}% atteint</span>
                        <span class="text-xs text-gray-500">Échéance: ${formatDate(goal.deadline)}</span>
                    </div>
                </div>
                
                <div class="flex justify-between items-center">
                    <div class="bg-blue-50 border border-blue-200 rounded px-2 py-1">
                        <p class="text-blue-700 text-xs">💰 ${formatAmount(dailyRequired, goal.currency)}/jour recommandé</p>
                    </div>
                    <button onclick="updateGoalProgress(${goal.id})" class="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition">
                        Mettre à jour
                    </button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = goalsHtml;

    // Load goals chart
    chartsManager.createGoalsChart('goalsChart', goals);
}

function loadBudgetCharts() {
    const budgets = api.getBudgets(currentUser.id);

    if (budgets.length > 0) {
        const budgetUsages = budgets.map(budget => {
            const usage = api.getBudgetUsage(currentUser.id, budget.category, budget.currency);
            return {
                ...usage,
                category: budget.category,
                currency: budget.currency
            };
        });

        chartsManager.createBudgetChart('budgetChart', budgetUsages);
    }
}

function loadBudgetAnalytics() {
    if (!currentUser) return;

    // Load monthly comparison
    const currentMonth = api.getExpenses(currentUser.id, getDateRange('month'));
    const lastMonth = api.getExpenses(currentUser.id, {
        startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0].substring(0, 8) + '01',
        endDate: new Date(new Date().setDate(0)).toISOString().split('T')[0]
    });

    chartsManager.createMonthlyComparisonChart('monthlyComparisonChart', currentMonth, lastMonth);

    // Load category trends
    loadCategoryTrends();

    // Load AI insights
    loadBudgetAIInsights();
}

function loadCategoryTrends() {
    const analytics = api.getExpenseAnalytics(currentUser.id, 'month');
    const container = document.getElementById('category-trends');

    if (analytics.byCategory.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-4">Aucune donnée disponible</p>';
        return;
    }

    const trendsHtml = analytics.byCategory.slice(0, 5).map(cat => `
        <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center gap-2">
                <span class="text-lg">${getCategoryIcon(cat.category)}</span>
                <span class="font-medium">${getCategoryLabel(cat.category)}</span>
            </div>
            <div class="text-right">
                <div class="font-semibold">${formatAmount(cat.total, cat.currency)}</div>
                <div class="text-xs text-gray-500">${cat.count} transactions</div>
            </div>
        </div>
    `).join('');

    container.innerHTML = trendsHtml;
}

async function loadBudgetAIInsights() {
    const container = document.getElementById('budget-ai-insights');

    if (!config.ai.coachingEnabled) {
        container.innerHTML = '<p class="text-gray-500 text-center py-4">Assistant IA désactivé</p>';
        return;
    }

    container.innerHTML = `
        <div class="text-center py-4">
            <div class="loading-dots">
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
            </div>
            <p class="mt-2 text-gray-600 text-sm">Génération d'insights...</p>
        </div>
    `;

    try {
        const budgets = api.getBudgets(currentUser.id);
        const goals = api.getGoals(currentUser.id);
        const insights = [];

        // Budget insights
        const overBudget = budgets.filter(b => {
            const usage = api.getBudgetUsage(currentUser.id, b.category, b.currency);
            return usage.isOverBudget;
        });

        if (overBudget.length > 0) {
            insights.push({
                type: 'warning',
                icon: '⚠️',
                title: 'Budgets dépassés',
                message: `${overBudget.length} budget(s) ont été dépassés ce mois`,
                suggestion: 'Révisez vos budgets ou réduisez ces dépenses'
            });
        }

        // Goals insights
        const completedGoals = goals.filter(g => g.isCompleted);
        if (completedGoals.length > 0) {
            insights.push({
                type: 'success',
                icon: '🎉',
                title: 'Objectifs atteints',
                message: `${completedGoals.length} objectif(s) ont été atteints`,
                suggestion: 'Félicitations! Définissez de nouveaux objectifs'
            });
        }

        const expiredGoals = goals.filter(g => !g.isCompleted && getDaysInRange(new Date().toISOString().split('T')[0], g.deadline) < 0);
        if (expiredGoals.length > 0) {
            insights.push({
                type: 'error',
                icon: '⏰',
                title: 'Objectifs expirés',
                message: `${expiredGoals.length} objectif(s) ont dépassé leur échéance`,
                suggestion: 'Révisez ou prolongez ces objectifs'
            });
        }

        // Performance insight
        if (budgets.length > 0) {
            const goodPerformance = budgets.filter(b => {
                const usage = api.getBudgetUsage(currentUser.id, b.category, b.currency);
                return usage.percentage <= 80;
            });

            if (goodPerformance.length === budgets.length) {
                insights.push({
                    type: 'success',
                    icon: '✨',
                    title: 'Excellent contrôle',
                    message: 'Tous vos budgets sont sous contrôle',
                    suggestion: 'Maintenez cette discipline financière'
                });
            }
        }

        if (insights.length === 0) {
            insights.push({
                type: 'info',
                icon: '💡',
                title: 'Continuez ainsi',
                message: 'Votre gestion budgétaire est équilibrée',
                suggestion: 'Pensez à définir de nouveaux objectifs'
            });
        }

        const insightsHtml = insights.map(insight => `
            <div class="border-l-4 border-${insight.type === 'success' ? 'green' : insight.type === 'warning' ? 'amber' : insight.type === 'error' ? 'red' : 'blue'}-500 bg-${insight.type === 'success' ? 'green' : insight.type === 'warning' ? 'amber' : insight.type === 'error' ? 'red' : 'blue'}-50 p-3 rounded-r-lg">
                <div class="flex items-start gap-2">
                    <span class="text-lg">${insight.icon}</span>
                    <div>
                        <h4 class="font-medium text-gray-800 text-sm">${insight.title}</h4>
                        <p class="text-gray-600 text-xs mt-1">${insight.message}</p>
                        <p class="text-gray-500 text-xs mt-1 italic">${insight.suggestion}</p>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = insightsHtml;

    } catch (error) {
        console.error('Error loading budget AI insights:', error);
        container.innerHTML = '<p class="text-red-500 text-center py-4">Erreur lors du chargement des insights</p>';
    }
}

// Form handlers
function createBudget(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const category = formData.get('category');
    const amount = parseFloat(formData.get('amount'));
    const currency = formData.get('currency');
    const period = formData.get('period');

    try {
        api.setBudget(currentUser.id, category, amount, currency, period);
        event.target.reset();
        loadBudgetData();
        showNotification('Budget créé avec succès!', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function createGoal(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const name = formData.get('name');
    const targetAmount = parseFloat(formData.get('targetAmount'));
    const currency = formData.get('currency');
    const deadline = formData.get('deadline');
    const description = formData.get('description');

    try {
        api.createGoal(currentUser.id, name, targetAmount, currency, deadline, description);
        event.target.reset();
        loadGoalsData();
        showNotification('Objectif créé avec succès!', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function deleteBudget(budgetId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce budget?')) {
        const budgets = api.getBudgets(currentUser.id);
        api.budgets = api.budgets.filter(b => b.id !== budgetId);
        api._saveBudgets();
        loadBudgetData();
        showNotification('Budget supprimé', 'info');
    }
}

function deleteGoal(goalId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet objectif?')) {
        api.goals = api.goals.filter(g => g.id !== goalId);
        api._saveGoals();
        loadGoalsData();
        showNotification('Objectif supprimé', 'info');
    }
}

function updateGoalProgress(goalId) {
    const goal = api.goals.find(g => g.id === goalId);
    if (!goal) return;

    const newAmount = prompt(`Montant actuel épargné pour "${goal.name}":`, goal.currentAmount);
    if (newAmount !== null && !isNaN(parseFloat(newAmount))) {
        api.updateGoalProgress(goalId, parseFloat(newAmount));
        loadGoalsData();
        showNotification('Progression mise à jour', 'success');
    }
}

function refreshBudgetData() {
    loadBudgetData();
    showNotification('Données actualisées', 'success');
}

function exportBudgetData() {
    const budgets = api.getBudgets(currentUser.id);
    const goals = api.getGoals(currentUser.id);

    const budgetData = budgets.map(budget => {
        const usage = api.getBudgetUsage(currentUser.id, budget.category, budget.currency);
        return {
            'Catégorie': getCategoryLabel(budget.category),
            'Montant budgété': budget.amount,
            'Devise': budget.currency,
            'Période': budget.period,
            'Montant dépensé': usage.spent,
            'Pourcentage utilisé': usage.percentage.toFixed(1) + '%',
            'Budget dépassé': usage.isOverBudget ? 'Oui' : 'Non'
        };
    });

    const goalData = goals.map(goal => ({
        'Nom': goal.name,
        'Montant cible': goal.targetAmount,
        'Montant actuel': goal.currentAmount,
        'Devise': goal.currency,
        'Progression': ((goal.currentAmount / goal.targetAmount) * 100).toFixed(1) + '%',
        'Échéance': goal.deadline,
        'Terminé': goal.isCompleted ? 'Oui' : 'Non'
    }));

    exportToCSV(budgetData, `budgets_${new Date().toISOString().split('T')[0]}.csv`);

    if (goalData.length > 0) {
        exportToCSV(goalData, `objectifs_${new Date().toISOString().split('T')[0]}.csv`);
    }

    showNotification('Données budgétaires exportées!', 'success');
}

function showBudgetSimulator() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 class="text-xl font-bold text-gray-800 mb-4">🎯 Simulateur de Budget</h3>
            <p class="text-gray-600 mb-4">Simulez l'impact d'une nouvelle dépense sur vos budgets</p>
            
            <form id="simulator-form">
                <div class="space-y-4">
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Montant</label>
                        <input type="number" name="amount" step="0.01" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Catégorie</label>
                        <select name="category" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                            ${Object.keys(config.categories).map(cat =>
        `<option value="${cat}">${config.categories[cat].icon} ${config.categories[cat].label}</option>`
    ).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="block text-gray-700 text-sm font-medium mb-1">Devise</label>
                        <select name="currency" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                            ${Object.keys(config.currencies).map(curr =>
        `<option value="${curr}" ${curr === currentUser.defaultCurrency ? 'selected' : ''}>${curr}</option>`
    ).join('')}
                        </select>
                    </div>
                </div>
                
                <div class="flex justify-end space-x-3 mt-6">
                    <button type="button" onclick="this.closest('.fixed').remove()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition">
                        Annuler
                    </button>
                    <button type="submit" class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition">
                        Simuler
                    </button>
                </div>
            </form>
            
            <div id="simulation-results" class="hidden mt-4 border-t pt-4"></div>
        </div>
    `;

    document.body.appendChild(modal);

    // Handle simulation
    modal.querySelector('#simulator-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const simulation = aiService.simulateScenario(currentUser.id, {
            amount: parseFloat(formData.get('amount')),
            category: formData.get('category'),
            currency: formData.get('currency')
        });

        const resultsDiv = modal.querySelector('#simulation-results');
        resultsDiv.innerHTML = `
            <h4 class="font-medium text-gray-800 mb-2">Résultats de la simulation</h4>
            ${simulation.budgetImpact.length > 0 ? `
                <div class="space-y-2 mb-3">
                    ${simulation.budgetImpact.map(impact => `
                        <div class="p-2 ${impact.willExceed ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'} rounded">
                            <p class="text-sm ${impact.willExceed ? 'text-red-800' : 'text-yellow-800'}">
                                ${impact.category}: ${impact.currentPercentage.toFixed(1)}% → ${impact.newPercentage.toFixed(1)}%
                                ${impact.willExceed ? ` (Dépassement: ${formatAmount(impact.excessAmount, formData.get('currency'))})` : ''}
                            </p>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            <div class="bg-blue-50 border border-blue-200 rounded p-2">
                <p class="text-blue-800 text-sm">${simulation.recommendations[0]}</p>
            </div>
        `;
        resultsDiv.classList.remove('hidden');
    });
}