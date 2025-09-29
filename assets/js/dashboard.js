// Dashboard management for Pocheo Tracker

function loadDashboard() {
    if (!currentUser) return;

    const dashboardPage = document.getElementById('dashboard-page');

    // Create dashboard HTML structure
    dashboardPage.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div class="flex justify-between items-center mb-8">
                <div>
                    <h2 class="text-3xl font-bold text-gray-800">Tableau de bord</h2>
                    <p class="text-gray-600 mt-1">Bienvenue ${currentUser.name}</p>
                </div>
                <div class="flex space-x-3">
                    <button onclick="showAICoach()" class="px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-lg hover:from-emerald-600 hover:to-cyan-600 transition flex items-center gap-2">
                        <span>🤖</span>
                        Assistant IA
                    </button>
                    <button onclick="refreshDashboard()" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                        🔄 Actualiser
                    </button>
                </div>
            </div>
            
            <!-- Quick Actions -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <button onclick="showPage('add-expense')" class="glass-effect rounded-xl p-6 text-left hover:shadow-lg transition group">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="font-semibold text-gray-800 group-hover:text-emerald-600">Ajouter une dépense</h3>
                            <p class="text-gray-600 text-sm">Enregistrer rapidement</p>
                        </div>
                        <div class="text-2xl">➕</div>
                    </div>
                </button>
                
                <button onclick="showPage('budget')" class="glass-effect rounded-xl p-6 text-left hover:shadow-lg transition group">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="font-semibold text-gray-800 group-hover:text-blue-600">Gérer budgets</h3>
                            <p class="text-gray-600 text-sm">Suivre vos objectifs</p>
                        </div>
                        <div class="text-2xl">🎯</div>
                    </div>
                </button>
                
                <button onclick="exportDashboardData()" class="glass-effect rounded-xl p-6 text-left hover:shadow-lg transition group">
                    <div class="flex items-center justify-between">
                        <div>
                            <h3 class="font-semibold text-gray-800 group-hover:text-purple-600">Exporter données</h3>
                            <p class="text-gray-600 text-sm">Rapport complet</p>
                        </div>
                        <div class="text-2xl">📊</div>
                    </div>
                </button>
            </div>
            
            <!-- Currency Stats -->
            <div id="currency-stats" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8"></div>

            <!-- Period Stats -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div class="glass-effect rounded-xl p-6 fade-in">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-gray-600 text-sm">Aujourd'hui</span>
                        <div class="w-3 h-3 bg-emerald-500 rounded-full"></div>
                    </div>
                    <p class="text-2xl font-bold text-gray-800" id="today-total">0</p>
                    <p class="text-xs text-gray-500 mt-1" id="today-count">0 dépenses</p>
                </div>
                
                <div class="glass-effect rounded-xl p-6 fade-in">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-gray-600 text-sm">Cette semaine</span>
                        <div class="w-3 h-3 bg-cyan-500 rounded-full"></div>
                    </div>
                    <p class="text-2xl font-bold text-gray-800" id="week-total">0</p>
                    <p class="text-xs text-gray-500 mt-1" id="week-count">0 dépenses</p>
                </div>
                
                <div class="glass-effect rounded-xl p-6 fade-in">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-gray-600 text-sm">Ce mois</span>
                        <div class="w-3 h-3 bg-purple-500 rounded-full"></div>
                    </div>
                    <p class="text-2xl font-bold text-gray-800" id="month-total">0</p>
                    <p class="text-xs text-gray-500 mt-1" id="month-count">0 dépenses</p>
                </div>
                
                <div class="glass-effect rounded-xl p-6 fade-in">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-gray-600 text-sm">Moyenne/jour</span>
                        <div class="w-3 h-3 bg-amber-500 rounded-full"></div>
                    </div>
                    <p class="text-2xl font-bold text-gray-800" id="daily-average">0</p>
                    <p class="text-xs text-gray-500 mt-1">Ce mois</p>
                </div>
            </div>

            <!-- Charts Row -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Répartition par catégorie</h3>
                        <select id="category-chart-period" onchange="updateCategoryChart()" class="text-sm border border-gray-300 rounded px-2 py-1">
                            <option value="week">Cette semaine</option>
                            <option value="month" selected>Ce mois</option>
                            <option value="year">Cette année</option>
                        </select>
                    </div>
                    <div class="chart-container">
                        <canvas id="categoryChart"></canvas>
                    </div>
                </div>
                
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Évolution (7 jours)</h3>
                        <button onclick="exportChart('trendChart', 'evolution_7_jours')" class="text-sm text-gray-500 hover:text-gray-700">
                            💾 Exporter
                        </button>
                    </div>
                    <div class="chart-container">
                        <canvas id="trendChart"></canvas>
                    </div>
                </div>
            </div>

            <!-- Budget Overview -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">État des budgets</h3>
                        <button onclick="showPage('budget')" class="text-sm text-emerald-600 hover:text-emerald-700">
                            Gérer →
                        </button>
                    </div>
                    <div id="budget-overview" class="space-y-3"></div>
                </div>
                
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Objectifs d'épargne</h3>
                        <button onclick="showPage('budget')" class="text-sm text-blue-600 hover:text-blue-700">
                            Voir tous →
                        </button>
                    </div>
                    <div id="goals-overview" class="space-y-3"></div>
                </div>
            </div>

            <!-- Recent Expenses and AI Insights -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Dernières dépenses</h3>
                        <button onclick="showPage('expenses')" class="text-sm text-gray-500 hover:text-gray-700">
                            Voir toutes →
                        </button>
                    </div>
                    <div id="recent-expenses" class="space-y-3 max-h-80 overflow-y-auto custom-scrollbar"></div>
                </div>
                
                <div class="glass-effect rounded-xl p-6">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Insights IA</h3>
                        <button onclick="showAICoach()" class="text-sm text-emerald-600 hover:text-emerald-700">
                            Assistant complet →
                        </button>
                    </div>
                    <div id="ai-insights" class="space-y-3"></div>
                </div>
            </div>
        </div>
    `;

    // Load dashboard data
    loadDashboardData();
}

function loadDashboardData() {
    if (!currentUser) return;

    const userExpenses = api.getExpenses(currentUser.id);

    // Load period statistics
    loadPeriodStats(userExpenses);

    // Load currency statistics
    loadCurrencyStats(userExpenses);

    // Load charts
    loadDashboardCharts(userExpenses);

    // Load budget overview
    loadBudgetOverview();

    // Load goals overview
    loadGoalsOverview();

    // Load recent expenses
    loadRecentExpenses(userExpenses);

    // Load AI insights
    loadAIInsights();
}

function loadPeriodStats(expenses) {
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

    // Calculate totals by currency for each period
    const todayExpenses = expenses.filter(e => e.date === today);
    const weekExpenses = expenses.filter(e => e.date >= weekAgo);
    const monthExpenses = expenses.filter(e => e.date >= monthStart);

    const todayTotals = calculateCurrencyTotals(todayExpenses);
    const weekTotals = calculateCurrencyTotals(weekExpenses);
    const monthTotals = calculateCurrencyTotals(monthExpenses);

    // Update DOM elements
    document.getElementById('today-total').innerHTML = formatCurrencyTotals(todayTotals);
    document.getElementById('today-count').textContent = `${todayExpenses.length} dépenses`;

    document.getElementById('week-total').innerHTML = formatCurrencyTotals(weekTotals);
    document.getElementById('week-count').textContent = `${weekExpenses.length} dépenses`;

    document.getElementById('month-total').innerHTML = formatCurrencyTotals(monthTotals);
    document.getElementById('month-count').textContent = `${monthExpenses.length} dépenses`;

    // Calculate daily average for the month
    const daysInMonth = getDaysInRange(monthStart, today);
    const monthTotal = Object.values(monthTotals).reduce((a, b) => a + b, 0);
    const dailyAverage = daysInMonth > 0 ? monthTotal / daysInMonth : 0;

    document.getElementById('daily-average').textContent = dailyAverage.toFixed(0);
}

function loadCurrencyStats(expenses) {
    const currencyTotals = calculateCurrencyTotals(expenses);
    const statsContainer = document.getElementById('currency-stats');

    const currencyStatsHtml = Object.keys(currencyTotals).map(currency => `
        <div class="glass-effect rounded-xl p-6 fade-in hover:shadow-lg transition">
            <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                    <span class="text-2xl">${getCurrencyIcon(currency)}</span>
                    <span class="font-medium text-gray-700">${config.currencies[currency]?.name || currency}</span>
                </div>
                <span class="${getCurrencyBadgeClass(currency)} px-2 py-1 rounded-full text-xs font-medium">
                    ${currency}
                </span>
            </div>
            <p class="text-2xl font-bold text-gray-800 mb-1">${formatAmount(currencyTotals[currency], currency)}</p>
            <p class="text-xs text-gray-500">${expenses.filter(e => e.currency === currency).length} transactions</p>
        </div>
    `).join('');

    if (Object.keys(currencyTotals).length === 0) {
        statsContainer.innerHTML = `
            <div class="col-span-full glass-effect rounded-xl p-12 text-center">
                <div class="text-6xl mb-4">💸</div>
                <h3 class="text-lg font-medium text-gray-800 mb-2">Aucune dépense enregistrée</h3>
                <p class="text-gray-600 mb-4">Commencez par ajouter votre première dépense</p>
                <button onclick="showPage('add-expense')" class="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                    Ajouter une dépense
                </button>
            </div>
        `;
    } else {
        statsContainer.innerHTML = currencyStatsHtml;
    }
}

function loadDashboardCharts(expenses) {
    // Category chart
    updateCategoryChart();

    // Trend chart (last 7 days)
    const last7Days = expenses.filter(e => {
        const expenseDate = new Date(e.date);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return expenseDate >= weekAgo;
    });

    chartsManager.createTrendChart('trendChart', last7Days, 7);
}

function updateCategoryChart() {
    const period = document.getElementById('category-chart-period')?.value || 'month';
    const dateRange = getDateRange(period);
    const expenses = api.getExpenses(currentUser.id, {
        startDate: dateRange.start,
        endDate: dateRange.end
    });

    chartsManager.createCategoryChart('categoryChart', expenses);
}

function loadBudgetOverview() {
    const budgets = api.getBudgets(currentUser.id);
    const container = document.getElementById('budget-overview');

    if (budgets.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <div class="text-4xl mb-2">🎯</div>
                <p class="mb-3">Aucun budget configuré</p>
                <button onclick="showPage('budget')" class="text-sm text-emerald-600 hover:text-emerald-700 underline">
                    Créer mon premier budget
                </button>
            </div>
        `;
        return;
    }

    const budgetHtml = budgets.slice(0, 4).map(budget => {
        const usage = api.getBudgetUsage(currentUser.id, budget.category, budget.currency, budget.period);
        const progressColor = usage.isOverBudget ? 'bg-red-500' :
            usage.percentage > 80 ? 'bg-amber-500' : 'bg-emerald-500';

        return `
            <div class="border border-gray-200 rounded-lg p-3">
                <div class="flex justify-between items-center mb-2">
                    <span class="font-medium text-gray-800">${getCategoryIcon(budget.category)} ${getCategoryLabel(budget.category)}</span>
                    <span class="text-sm text-gray-500">${budget.currency}</span>
                </div>
                <div class="flex justify-between items-center mb-1">
                    <span class="text-sm">${formatAmount(usage.spent, budget.currency)}</span>
                    <span class="text-sm font-medium">${formatAmount(budget.amount, budget.currency)}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="${progressColor} h-2 rounded-full transition-all duration-300" 
                         style="width: ${Math.min(100, usage.percentage)}%"></div>
                </div>
                <div class="text-xs text-gray-500 mt-1">
                    ${usage.percentage.toFixed(1)}% utilisé
                    ${usage.isOverBudget ? `(+${formatAmount(usage.spent - budget.amount, budget.currency)})` : ''}
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = budgetHtml;
}

function loadGoalsOverview() {
    const goals = api.getGoals(currentUser.id);
    const container = document.getElementById('goals-overview');

    if (goals.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <div class="text-4xl mb-2">🎯</div>
                <p class="mb-3">Aucun objectif défini</p>
                <button onclick="showPage('budget')" class="text-sm text-blue-600 hover:text-blue-700 underline">
                    Créer mon premier objectif
                </button>
            </div>
        `;
        return;
    }

    const goalsHtml = goals.slice(0, 3).map(goal => {
        const progress = (goal.currentAmount / goal.targetAmount) * 100;
        const daysLeft = getDaysInRange(new Date().toISOString().split('T')[0], goal.deadline);

        return `
            <div class="border border-gray-200 rounded-lg p-3">
                <div class="flex justify-between items-start mb-2">
                    <h4 class="font-medium text-gray-800">${goal.name}</h4>
                    <span class="text-xs px-2 py-1 ${goal.isCompleted ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'} rounded-full">
                        ${goal.isCompleted ? 'Terminé' : `${daysLeft}j restants`}
                    </span>
                </div>
                <div class="flex justify-between items-center mb-1">
                    <span class="text-sm">${formatAmount(goal.currentAmount, goal.currency)}</span>
                    <span class="text-sm font-medium">${formatAmount(goal.targetAmount, goal.currency)}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2 goal-progress">
                    <div class="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                         style="width: ${Math.min(100, progress)}%"></div>
                </div>
                <div class="text-xs text-gray-500 mt-1">
                    ${progress.toFixed(1)}% atteint
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = goalsHtml;
}

function loadRecentExpenses(expenses) {
    const container = document.getElementById('recent-expenses');
    const recentExpenses = expenses.slice(0, 8);

    if (recentExpenses.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <div class="text-4xl mb-2">💳</div>
                <p>Aucune dépense récente</p>
            </div>
        `;
        return;
    }

    const expensesHtml = recentExpenses.map(expense => `
        <div class="expense-item flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
            <div class="flex items-center space-x-3">
                <span class="text-xl">${getCategoryIcon(expense.category)}</span>
                <div>
                    <p class="font-medium text-gray-800">${truncateText(expense.description || 'Sans description', 25)}</p>
                    <p class="text-sm text-gray-500">
                        ${formatDateTime(expense.date, expense.time)} • ${getCategoryLabel(expense.category)}
                    </p>
                </div>
            </div>
            <div class="text-right">
                <span class="font-semibold text-gray-900">${formatAmount(expense.amount, expense.currency)}</span>
                <div class="text-xs text-gray-500 mt-1">${getRelativeTime(expense.date)}</div>
            </div>
        </div>
    `).join('');

    container.innerHTML = expensesHtml;
}

async function loadAIInsights() {
    const container = document.getElementById('ai-insights');

    if (!config.ai.coachingEnabled || !currentUser.preferences?.aiCoaching) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <div class="text-4xl mb-2">🤖</div>
                <p class="mb-3">Assistant IA désactivé</p>
                <button onclick="showPage('profile')" class="text-sm text-emerald-600 hover:text-emerald-700 underline">
                    Activer dans les paramètres
                </button>
            </div>
        `;
        return;
    }

    // Show loading
    container.innerHTML = `
        <div class="text-center py-8">
            <div class="loading-dots">
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
            </div>
            <p class="mt-2 text-gray-600 text-sm">Analyse en cours...</p>
        </div>
    `;

    try {
        // Get quick insights
        const expenses = api.getExpenses(currentUser.id);
        const analytics = api.getExpenseAnalytics(currentUser.id, 'week');
        const anomalies = api.detectAnomalies(currentUser.id);
        const predictions = api.predictFutureExpenses(currentUser.id);

        let insights = [];

        // Anomaly insights
        if (anomalies.length > 0) {
            const highAnomalies = anomalies.filter(a => a.severity === 'high');
            if (highAnomalies.length > 0) {
                insights.push({
                    type: 'warning',
                    icon: '🚨',
                    title: 'Dépenses inhabituelles',
                    message: `${highAnomalies.length} dépense(s) sortent de vos habitudes`,
                    action: 'Voir détails',
                    onClick: () => showAnomalies(anomalies)
                });
            }
        }

        // Budget insights
        const budgets = api.getBudgets(currentUser.id);
        const overBudget = budgets.filter(b => {
            const usage = api.getBudgetUsage(currentUser.id, b.category, b.currency);
            return usage.isOverBudget;
        });

        if (overBudget.length > 0) {
            insights.push({
                type: 'error',
                icon: '📊',
                title: 'Budgets dépassés',
                message: `${overBudget.length} budget(s) ont été dépassés`,
                action: 'Ajuster budgets',
                onClick: () => showPage('budget')
            });
        }

        // Spending trend
        if (analytics.averagePerDay > 0) {
            const previousAnalytics = api.getExpenseAnalytics(currentUser.id, 'month');
            if (previousAnalytics.averagePerDay > 0) {
                const change = percentageChange(previousAnalytics.averagePerDay, analytics.averagePerDay);
                if (Math.abs(change) > 25) {
                    insights.push({
                        type: change > 0 ? 'warning' : 'success',
                        icon: change > 0 ? '📈' : '📉',
                        title: change > 0 ? 'Dépenses en hausse' : 'Dépenses en baisse',
                        message: `${Math.abs(change).toFixed(0)}% ${change > 0 ? "d'augmentation" : "de réduction"} cette semaine`,
                        action: change > 0 ? 'Analyser' : 'Continuer!'
                    });
                }
            }
        }

        // Predictions insight
        if (predictions.length > 0) {
            const topPrediction = predictions[0];
            if (topPrediction.confidence > 0.5) {
                insights.push({
                    type: 'info',
                    icon: '🔮',
                    title: 'Prédiction du mois',
                    message: `${getCategoryLabel(topPrediction.category)}: ${formatAmount(topPrediction.predictedAmount, topPrediction.currency)} prévu`,
                    action: 'Voir prédictions'
                });
            }
        }

        // Success message if no issues
        if (insights.length === 0) {
            insights.push({
                type: 'success',
                icon: '✨',
                title: 'Tout va bien!',
                message: 'Vos finances sont sur la bonne voie',
                action: 'Continuer'
            });
        }

        // Render insights (max 3)
        const insightsHtml = insights.slice(0, 3).map(insight => `
            <div class="border-l-4 border-${insight.type === 'success' ? 'emerald' : insight.type === 'warning' ? 'amber' : insight.type === 'error' ? 'red' : 'blue'}-500 bg-${insight.type === 'success' ? 'emerald' : insight.type === 'warning' ? 'amber' : insight.type === 'error' ? 'red' : 'blue'}-50 p-3 rounded-r-lg">
                <div class="flex items-start justify-between">
                    <div class="flex items-start gap-2">
                        <span class="text-lg">${insight.icon}</span>
                        <div>
                            <h4 class="font-medium text-gray-800 text-sm">${insight.title}</h4>
                            <p class="text-gray-600 text-xs mt-1">${insight.message}</p>
                        </div>
                    </div>
                    ${insight.onClick ? `
                        <button onclick="(${insight.onClick.toString()})()" class="text-xs px-2 py-1 bg-white/70 hover:bg-white rounded text-gray-700 transition">
                            ${insight.action}
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');

        container.innerHTML = insightsHtml;

    } catch (error) {
        console.error('Error loading AI insights:', error);
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <div class="text-4xl mb-2">🤖</div>
                <p class="text-sm">Impossible de charger les insights</p>
                <button onclick="loadAIInsights()" class="text-xs text-emerald-600 hover:text-emerald-700 underline mt-2">
                    Réessayer
                </button>
            </div>
        `;
    }
}

// Utility functions for dashboard
function calculateCurrencyTotals(expenses) {
    const totals = {};
    expenses.forEach(expense => {
        if (!totals[expense.currency]) totals[expense.currency] = 0;
        totals[expense.currency] += expense.amount;
    });
    return totals;
}

function formatCurrencyTotals(totals) {
    const currencies = Object.keys(totals);
    if (currencies.length === 0) return '0';

    if (currencies.length === 1) {
        const currency = currencies[0];
        return formatAmount(totals[currency], currency);
    }

    return currencies
        .map(currency => formatAmount(totals[currency], currency))
        .join(' + ');
}

function refreshDashboard() {
    const button = event.target;
    const stopLoading = showLoading(button, 'Actualisation...');

    setTimeout(() => {
        loadDashboardData();
        stopLoading();
        showNotification('Tableau de bord actualisé', 'success');
    }, 1000);
}

function exportDashboardData() {
    if (!currentUser) return;

    const expenses = api.getExpenses(currentUser.id);
    const budgets = api.getBudgets(currentUser.id);
    const goals = api.getGoals(currentUser.id);

    // Prepare comprehensive export data
    const exportData = {
        user: {
            name: currentUser.name,
            email: currentUser.email,
            defaultCurrency: currentUser.defaultCurrency,
            exportDate: new Date().toISOString()
        },
        summary: {
            totalExpenses: expenses.length,
            totalBudgets: budgets.length,
            totalGoals: goals.length,
            currencies: [...new Set(expenses.map(e => e.currency))]
        },
        expenses: expenses.map(e => ({
            date: e.date,
            time: e.time,
            description: e.description,
            category: getCategoryLabel(e.category),
            amount: e.amount,
            currency: e.currency
        })),
        budgets: budgets.map(b => ({
            category: getCategoryLabel(b.category),
            amount: b.amount,
            currency: b.currency,
            period: b.period,
            usage: api.getBudgetUsage(currentUser.id, b.category, b.currency)
        })),
        goals: goals.map(g => ({
            name: g.name,
            targetAmount: g.targetAmount,
            currentAmount: g.currentAmount,
            currency: g.currency,
            deadline: g.deadline,
            progress: ((g.currentAmount / g.targetAmount) * 100).toFixed(1) + '%',
            isCompleted: g.isCompleted
        }))
    };

    // Create detailed CSV export
    const csvData = expenses.map(expense => ({
        'Date': expense.date,
        'Heure': expense.time || '',
        'Description': expense.description || '',
        'Catégorie': getCategoryLabel(expense.category),
        'Montant': expense.amount,
        'Devise': expense.currency,
        'Créé le': new Date(expense.createdAt).toLocaleDateString('fr-FR')
    }));

    const filename = `pocheo_tracker_export_${new Date().toISOString().split('T')[0]}.csv`;
    exportToCSV(csvData, filename);

    // Also save JSON summary
    const jsonBlob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const jsonUrl = URL.createObjectURL(jsonBlob);
    const jsonLink = document.createElement('a');
    jsonLink.href = jsonUrl;
    jsonLink.download = `pocheo_tracker_summary_${new Date().toISOString().split('T')[0]}.json`;
    jsonLink.click();

    showNotification('Données exportées avec succès!', 'success');
}

// Chart export function
function exportChart(chartId, filename) {
    chartsManager.exportChart(chartId, filename);
    showNotification('Graphique exporté!', 'success');
}