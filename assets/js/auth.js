// Authentication system for Pocheo Tracker

// Global user state
let currentUser = null;

// Authentication functions
function register(event) {
    event.preventDefault();

    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const currency = document.getElementById('register-currency').value;

    try {
        const result = api.register(name, email, password, currency);
        currentUser = result.user;
        setLocalStorage(config.storage.currentUser, currentUser);

        showApp();
        showNotification('Compte créé avec succès! Bienvenue dans Pocheo Tracker!', 'success');

        // Show AI onboarding
        setTimeout(() => showAIOnboarding(), 1000);

    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function login(event) {
    event.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    try {
        const result = api.login(email, password);
        currentUser = result.user;
        setLocalStorage(config.storage.currentUser, currentUser);

        showApp();
        showNotification(`Bienvenue ${currentUser.name}!`, 'success');

        // Check for AI insights
        setTimeout(() => checkForAIInsights(), 2000);

    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem(config.storage.currentUser);

    // Clear sensitive data
    clearSensitiveData();

    showLogin();
    showNotification('Déconnexion réussie', 'info');
}

function showLogin() {
    hideAllPages();
    document.getElementById('login-page').classList.remove('hidden');
    document.getElementById('navbar').classList.add('hidden');

    // Focus on email field
    setTimeout(() => {
        document.getElementById('login-email').focus();
    }, 100);
}

function showRegister() {
    hideAllPages();
    document.getElementById('register-page').classList.remove('hidden');
    document.getElementById('navbar').classList.add('hidden');

    // Focus on name field
    setTimeout(() => {
        document.getElementById('register-name').focus();
    }, 100);
}

function showApp() {
    hideAllPages();
    document.getElementById('navbar').classList.remove('hidden');

    // Update navbar with user info
    updateNavbarUserInfo();

    // Show dashboard by default
    showPage('dashboard');

    // Initialize user-specific features
    initializeUserFeatures();
}

function updateNavbarUserInfo() {
    if (!currentUser) return;

    const profilePic = document.getElementById('navbar-profile-pic');
    const username = document.getElementById('navbar-username');

    profilePic.src = currentUser.profilePicture || 'assets/images/default-avatar.png';
    username.textContent = currentUser.name;
}

function updateUserProfile(updates) {
    if (!currentUser) return;

    try {
        const updatedUser = api.updateUser(currentUser.id, updates);
        currentUser = updatedUser;
        setLocalStorage(config.storage.currentUser, currentUser);

        // Update navbar
        updateNavbarUserInfo();

        return updatedUser;
    } catch (error) {
        throw error;
    }
}

function uploadProfilePicture(file) {
    return new Promise((resolve, reject) => {
        // Validate file
        const errors = validateImageFile(file);
        if (errors.length > 0) {
            reject(new Error(errors[0]));
            return;
        }

        // Resize and compress image
        resizeImage(file, 400, 400, 0.8).then(compressedBlob => {
            const reader = new FileReader();
            reader.onload = function (e) {
                try {
                    const updatedUser = api.updateProfilePicture(currentUser.id, e.target.result);
                    currentUser = updatedUser;
                    setLocalStorage(config.storage.currentUser, currentUser);

                    updateNavbarUserInfo();
                    resolve(updatedUser);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('Erreur lors de la lecture du fichier'));
            reader.readAsDataURL(compressedBlob);
        }).catch(reject);
    });
}

function initializeUserFeatures() {
    if (!currentUser) return;

    // Set default currency in forms
    const currencySelects = document.querySelectorAll('select[id$="-currency"]');
    currencySelects.forEach(select => {
        if (select.value === '' || select.value === config.app.defaultCurrency) {
            select.value = currentUser.defaultCurrency;
        }
    });

    // Check for budget alerts
    setTimeout(() => checkBudgetAlerts(), 3000);

    // Check for anomalies
    if (currentUser.preferences?.aiCoaching) {
        setTimeout(() => checkForAnomalies(), 5000);
    }
}

function checkBudgetAlerts() {
    if (!currentUser) return;

    const budgets = api.getBudgets(currentUser.id);
    const alerts = [];

    budgets.forEach(budget => {
        const usage = api.getBudgetUsage(currentUser.id, budget.category, budget.currency, budget.period);

        if (usage.percentage >= 90 && !usage.isOverBudget) {
            alerts.push({
                type: 'warning',
                message: `Attention: 90% du budget ${getCategoryLabel(budget.category)} utilisé (${formatAmount(usage.spent, budget.currency)} / ${formatAmount(budget.budgetAmount, budget.currency)})`
            });
        } else if (usage.isOverBudget) {
            alerts.push({
                type: 'error',
                message: `Budget ${getCategoryLabel(budget.category)} dépassé! ${formatAmount(usage.spent, budget.currency)} / ${formatAmount(budget.budgetAmount, budget.currency)}`
            });
        }
    });

    // Show alerts with delay between them
    alerts.forEach((alert, index) => {
        setTimeout(() => {
            showNotification(alert.message, alert.type, 8000);
        }, index * 2000);
    });
}

function checkForAnomalies() {
    if (!currentUser || !currentUser.preferences?.aiCoaching) return;

    const anomalies = api.detectAnomalies(currentUser.id);

    if (anomalies.length > 0) {
        const highSeverityAnomalies = anomalies.filter(a => a.severity === 'high');

        if (highSeverityAnomalies.length > 0) {
            setTimeout(() => {
                showNotification(
                    `🤖 ${highSeverityAnomalies.length} dépense(s) inhabituelle(s) détectée(s). Cliquez pour voir les détails.`,
                    'warning',
                    0
                ).addEventListener('click', () => showAnomalies(anomalies));
            }, 3000);
        }
    }
}

function showAnomalies(anomalies) {
    const modal = document.getElementById('ai-coach-modal');
    const content = document.getElementById('ai-coach-content');

    content.innerHTML = `
        <div class="space-y-4">
            <div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 class="font-semibold text-amber-800 mb-2">🚨 Dépenses inhabituelles détectées</h4>
                <p class="text-amber-700 text-sm">
                    Notre IA a identifié ${anomalies.length} dépense(s) qui sortent de vos habitudes habituelles.
                </p>
            </div>
            
            <div class="space-y-3">
                ${anomalies.map(anomaly => `
                    <div class="border rounded-lg p-4 ${anomaly.severity === 'high' ? 'border-red-200 bg-red-50' : 'border-yellow-200 bg-yellow-50'}">
                        <div class="flex items-start justify-between">
                            <div>
                                <p class="font-medium ${anomaly.severity === 'high' ? 'text-red-800' : 'text-yellow-800'}">
                                    ${anomaly.message}
                                </p>
                                <p class="text-sm text-gray-600 mt-1">
                                    ${formatDateTime(anomaly.expense.date, anomaly.expense.time)} - ${anomaly.expense.description}
                                </p>
                            </div>
                            <span class="px-2 py-1 text-xs font-medium rounded-full ${anomaly.severity === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}">
                                ${anomaly.severity === 'high' ? 'Élevé' : 'Moyen'}
                            </span>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h5 class="font-medium text-blue-800 mb-2">💡 Recommandations</h5>
                <ul class="text-blue-700 text-sm space-y-1">
                    <li>• Vérifiez si ces dépenses étaient prévues</li>
                    <li>• Ajustez vos budgets si nécessaire</li>
                    <li>• Consultez votre historique pour identifier des tendances</li>
                </ul>
            </div>
            
            <div class="flex justify-end space-x-3">
                <button onclick="closeAICoach()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition">
                    Fermer
                </button>
                <button onclick="showPage('budget')" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                    Gérer les budgets
                </button>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
}

function showAIOnboarding() {
    const modal = document.getElementById('ai-coach-modal');
    const content = document.getElementById('ai-coach-content');

    content.innerHTML = `
        <div class="text-center space-y-6">
            <div class="w-20 h-20 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-full flex items-center justify-center mx-auto">
                <span class="text-3xl">🤖</span>
            </div>
            
            <div>
                <h3 class="text-2xl font-bold text-gray-800 mb-2">Bienvenue dans Pocheo Tracker!</h3>
                <p class="text-gray-600">Votre assistant financier personnel avec intelligence artificielle</p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <div class="bg-emerald-50 rounded-lg p-4">
                    <div class="flex items-center gap-2 mb-2">
                        <span class="text-lg">🎯</span>
                        <h4 class="font-semibold text-emerald-800">Catégorisation automatique</h4>
                    </div>
                    <p class="text-emerald-700 text-sm">L'IA analyse vos descriptions et suggère automatiquement la bonne catégorie.</p>
                </div>
                
                <div class="bg-blue-50 rounded-lg p-4">
                    <div class="flex items-center gap-2 mb-2">
                        <span class="text-lg">📊</span>
                        <h4 class="font-semibold text-blue-800">Prédictions intelligentes</h4>
                    </div>
                    <p class="text-blue-700 text-sm">Anticipation de vos dépenses futures basée sur vos habitudes.</p>
                </div>
                
                <div class="bg-purple-50 rounded-lg p-4">
                    <div class="flex items-center gap-2 mb-2">
                        <span class="text-lg">🚨</span>
                        <h4 class="font-semibold text-purple-800">Détection d'anomalies</h4>
                    </div>
                    <p class="text-purple-700 text-sm">Alertes automatiques pour les dépenses inhabituelles.</p>
                </div>
                
                <div class="bg-amber-50 rounded-lg p-4">
                    <div class="flex items-center gap-2 mb-2">
                        <span class="text-lg">💡</span>
                        <h4 class="font-semibold text-amber-800">Conseils personnalisés</h4>
                    </div>
                    <p class="text-amber-700 text-sm">Recommandations adaptées à votre situation financière.</p>
                </div>
            </div>
            
            <div class="bg-gray-50 rounded-lg p-4">
                <p class="text-sm text-gray-600">
                    <strong>Note:</strong> Toutes vos données restent privées et sécurisées. L'IA traite uniquement vos informations financières pour vous offrir une meilleure expérience.
                </p>
            </div>
            
            <div class="flex justify-center">
                <button onclick="closeAICoach(); showPage('add-expense')" class="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium">
                    Commencer à utiliser Pocheo Tracker
                </button>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
}

function checkForAIInsights() {
    if (!currentUser || !currentUser.preferences?.aiCoaching) return;

    const expenses = api.getExpenses(currentUser.id);
    const lastWeekExpenses = api.getExpenses(currentUser.id, getDateRange('week'));

    if (expenses.length > 10 && lastWeekExpenses.length > 0) {
        const insights = generateAIInsights(expenses, lastWeekExpenses);
        if (insights.length > 0) {
            setTimeout(() => showAIInsights(insights), 2000);
        }
    }
}

function generateAIInsights(expenses, recentExpenses) {
    const insights = [];

    // Analyze spending trends
    const analytics = api.getExpenseAnalytics(currentUser.id, 'week');
    const previousAnalytics = api.getExpenseAnalytics(currentUser.id, 'month');

    // Weekly vs monthly comparison
    if (analytics.averagePerDay > 0 && previousAnalytics.averagePerDay > 0) {
        const change = percentageChange(previousAnalytics.averagePerDay, analytics.averagePerDay);

        if (Math.abs(change) > 20) {
            insights.push({
                type: change > 0 ? 'warning' : 'success',
                title: change > 0 ? 'Augmentation des dépenses' : 'Réduction des dépenses',
                message: `Vos dépenses ont ${change > 0 ? 'augmenté' : 'diminué'} de ${Math.abs(Math.round(change))}% cette semaine`,
                action: change > 0 ? 'Voir les budgets' : 'Continuer ainsi!'
            });
        }
    }

    // Top category insight
    if (analytics.mostExpensiveCategory) {
        const category = analytics.mostExpensiveCategory;
        insights.push({
            type: 'info',
            title: 'Catégorie principale',
            message: `${getCategoryLabel(category.category)} représente votre plus grosse dépense cette semaine (${formatAmount(category.total, category.currency)})`,
            action: 'Optimiser cette catégorie'
        });
    }

    return insights.slice(0, 2); // Limit to 2 insights
}

function showAIInsights(insights) {
    insights.forEach((insight, index) => {
        setTimeout(() => {
            const notification = showNotification(
                `🤖 ${insight.title}: ${insight.message}`,
                insight.type,
                0
            );

            if (insight.action) {
                const actionBtn = document.createElement('button');
                actionBtn.className = 'ml-2 text-xs underline hover:no-underline';
                actionBtn.textContent = insight.action;
                actionBtn.onclick = () => {
                    notification.remove();
                    if (insight.action.includes('budget')) {
                        showPage('budget');
                    }
                };
                notification.appendChild(actionBtn);
            }
        }, index * 3000);
    });
}

function clearSensitiveData() {
    // Clear any cached AI data
    localStorage.removeItem(config.storage.aiCache);

    // Clear any temporary form data
    const forms = document.querySelectorAll('form');
    forms.forEach(form => form.reset());
}

// Initialize authentication on page load
function initAuth() {
    const savedUser = getLocalStorage(config.storage.currentUser);

    if (savedUser) {
        // Verify user still exists in database
        const existingUser = api.users.find(u => u.id === savedUser.id);
        if (existingUser) {
            currentUser = existingUser;
            showApp();
        } else {
            // User no longer exists, clear storage
            localStorage.removeItem(config.storage.currentUser);
            showLogin();
        }
    } else {
        showLogin();
    }
}