// API and Data Management for Pocheo Tracker

class PocheoAPI {
    constructor() {
        this.users = getLocalStorage(config.storage.users, []);
        this.expenses = getLocalStorage(config.storage.expenses, []);
        this.budgets = getLocalStorage(config.storage.budgets, []);
        this.goals = getLocalStorage(config.storage.goals, []);
        this.aiCache = getLocalStorage(config.storage.aiCache, {});
        this.currentToken = null;

        this.initializeDemoData();
    }

    // User Management
    register(name, email, password, currency) {
        // Validate input
        if (!validateEmail(email)) {
            throw new Error('Email invalide');
        }

        const passwordErrors = validatePassword(password);
        if (passwordErrors.length > 0) {
            throw new Error(passwordErrors[0]);
        }

        if (this.users.find(u => u.email === email)) {
            throw new Error('Email déjà utilisé');
        }

        const user = {
            id: Date.now(),
            name: sanitizeInput(name),
            email: email.toLowerCase(),
            password: btoa(password), // Simple encoding (NOT secure for production)
            defaultCurrency: currency || 'XOF',
            profilePicture: null,
            createdAt: new Date().toISOString(),
            preferences: {
                notifications: true,
                aiCoaching: true,
                proactiveAdvice: true
            }
        };

        this.users.push(user);
        this._saveUsers();

        // Create default budgets
        this._createDefaultBudgets(user.id);

        return { user, token: `token_${user.id}` };
    }

    login(email, password) {
        const user = this.users.find(u =>
            u.email === email.toLowerCase() &&
            u.password === btoa(password)
        );

        if (!user) {
            throw new Error('Email ou mot de passe incorrect');
        }

        return { user, token: `token_${user.id}` };
    }

    updateUser(userId, updates) {
        const index = this.users.findIndex(u => u.id === userId);
        if (index === -1) return null;

        // Sanitize updates
        if (updates.name) {
            updates.name = sanitizeInput(updates.name);
        }
        if (updates.email) {
            updates.email = updates.email.toLowerCase();
            // Check if email is already used by another user
            const existingUser = this.users.find(u => u.email === updates.email && u.id !== userId);
            if (existingUser) {
                throw new Error('Email déjà utilisé');
            }
        }

        this.users[index] = { ...this.users[index], ...updates };
        this._saveUsers();
        return this.users[index];
    }

    updateProfilePicture(userId, imageDataUrl) {
        return this.updateUser(userId, { profilePicture: imageDataUrl });
    }

    // Expense Management
    addExpense(expense) {
        const newExpense = {
            ...expense,
            id: Date.now() + Math.random(),
            userId: currentUser.id,
            amount: parseFloat(expense.amount),
            description: sanitizeInput(expense.description || ''),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.expenses.push(newExpense);
        this._saveExpenses();

        // Check for budget alerts
        this._checkBudgetAlerts(currentUser.id, newExpense);

        return newExpense;
    }

    getExpenses(userId, filters = {}) {
        let userExpenses = this.expenses.filter(e => e.userId === userId);

        // Apply filters
        if (filters.startDate) {
            userExpenses = userExpenses.filter(e => e.date >= filters.startDate);
        }
        if (filters.endDate) {
            userExpenses = userExpenses.filter(e => e.date <= filters.endDate);
        }
        if (filters.startTime && filters.endTime) {
            userExpenses = userExpenses.filter(e => {
                const expenseTime = e.time || '00:00';
                return expenseTime >= filters.startTime && expenseTime <= filters.endTime;
            });
        }
        if (filters.category) {
            userExpenses = userExpenses.filter(e => e.category === filters.category);
        }
        if (filters.currency) {
            userExpenses = userExpenses.filter(e => e.currency === filters.currency);
        }
        if (filters.minAmount !== undefined) {
            userExpenses = userExpenses.filter(e => e.amount >= filters.minAmount);
        }
        if (filters.maxAmount !== undefined) {
            userExpenses = userExpenses.filter(e => e.amount <= filters.maxAmount);
        }

        // Sort by date and time (most recent first)
        return userExpenses.sort((a, b) => {
            const dateComparison = new Date(b.date) - new Date(a.date);
            if (dateComparison !== 0) return dateComparison;

            const timeA = a.time || '00:00';
            const timeB = b.time || '00:00';
            return timeB.localeCompare(timeA);
        });
    }

    updateExpense(id, updates) {
        const index = this.expenses.findIndex(e => e.id === id);
        if (index === -1) return null;

        if (updates.description) {
            updates.description = sanitizeInput(updates.description);
        }
        if (updates.amount !== undefined) {
            updates.amount = parseFloat(updates.amount);
        }

        this.expenses[index] = {
            ...this.expenses[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };
        this._saveExpenses();
        return this.expenses[index];
    }

    deleteExpense(id) {
        this.expenses = this.expenses.filter(e => e.id !== id);
        this._saveExpenses();
        return true;
    }

    // Budget Management
    getBudgets(userId) {
        return this.budgets.filter(b => b.userId === userId);
    }

    setBudget(userId, category, amount, currency, period = 'monthly') {
        const existingIndex = this.budgets.findIndex(b =>
            b.userId === userId &&
            b.category === category &&
            b.currency === currency &&
            b.period === period
        );

        const budget = {
            id: existingIndex >= 0 ? this.budgets[existingIndex].id : Date.now(),
            userId,
            category,
            amount: parseFloat(amount),
            currency,
            period,
            createdAt: existingIndex >= 0 ? this.budgets[existingIndex].createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            alertThresholds: config.budget.alertThresholds
        };

        if (existingIndex >= 0) {
            this.budgets[existingIndex] = budget;
        } else {
            this.budgets.push(budget);
        }

        this._saveBudgets();
        return budget;
    }

    getBudgetUsage(userId, category, currency, period = 'monthly') {
        const dateRange = getDateRange(period);
        const expenses = this.getExpenses(userId, {
            startDate: dateRange.start,
            endDate: dateRange.end,
            category,
            currency
        });

        const totalSpent = sum(expenses, 'amount');
        const budget = this.budgets.find(b =>
            b.userId === userId &&
            b.category === category &&
            b.currency === currency &&
            b.period === period
        );

        return {
            budgetAmount: budget ? budget.amount : 0,
            spent: totalSpent,
            remaining: budget ? Math.max(0, budget.amount - totalSpent) : 0,
            percentage: budget && budget.amount > 0 ? (totalSpent / budget.amount) * 100 : 0,
            isOverBudget: budget ? totalSpent > budget.amount : false
        };
    }

    // Goals Management
    getGoals(userId) {
        return this.goals.filter(g => g.userId === userId);
    }

    createGoal(userId, name, targetAmount, currency, deadline, description = '') {
        const goal = {
            id: Date.now(),
            userId,
            name: sanitizeInput(name),
            targetAmount: parseFloat(targetAmount),
            currency,
            deadline,
            description: sanitizeInput(description),
            currentAmount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isCompleted: false
        };

        this.goals.push(goal);
        this._saveGoals();
        return goal;
    }

    updateGoalProgress(goalId, amount) {
        const index = this.goals.findIndex(g => g.id === goalId);
        if (index === -1) return null;

        this.goals[index].currentAmount = parseFloat(amount);
        this.goals[index].updatedAt = new Date().toISOString();

        if (this.goals[index].currentAmount >= this.goals[index].targetAmount) {
            this.goals[index].isCompleted = true;
        }

        this._saveGoals();
        return this.goals[index];
    }

    // Analytics
    getExpenseAnalytics(userId, period = 'month') {
        const dateRange = getDateRange(period);
        const expenses = this.getExpenses(userId, {
            startDate: dateRange.start,
            endDate: dateRange.end
        });

        // Group by category and currency
        const byCategory = groupBy(expenses, 'category');
        const byCurrency = groupBy(expenses, 'currency');

        // Calculate totals
        const totalsByCategory = Object.keys(byCategory).map(category => ({
            category,
            total: sum(byCategory[category], 'amount'),
            count: byCategory[category].length,
            currency: byCategory[category][0]?.currency || 'XOF'
        }));

        const totalsByCurrency = Object.keys(byCurrency).map(currency => ({
            currency,
            total: sum(byCurrency[currency], 'amount'),
            count: byCurrency[currency].length
        }));

        return {
            totalExpenses: expenses.length,
            totalAmount: sum(expenses, 'amount'),
            byCategory: totalsByCategory,
            byCurrency: totalsByCurrency,
            averagePerDay: expenses.length > 0 ? sum(expenses, 'amount') / getDaysInRange(dateRange.start, dateRange.end) : 0,
            mostExpensiveCategory: totalsByCategory.sort((a, b) => b.total - a.total)[0],
            period: period,
            dateRange
        };
    }

    // Anomaly Detection
    detectAnomalies(userId) {
        const expenses = this.getExpenses(userId);
        const anomalies = [];

        // Group by category for comparison
        const byCategory = groupBy(expenses, 'category');

        Object.keys(byCategory).forEach(category => {
            const categoryExpenses = byCategory[category];
            const amounts = categoryExpenses.map(e => e.amount);
            const avgAmount = average(amounts);
            const threshold = avgAmount * config.ai.anomalyThreshold;

            categoryExpenses.forEach(expense => {
                if (expense.amount > threshold) {
                    anomalies.push({
                        expense,
                        type: 'amount',
                        severity: expense.amount > threshold * 2 ? 'high' : 'medium',
                        message: `Dépense ${getCategoryLabel(category)} inhabituellement élevée: ${formatAmount(expense.amount, expense.currency)} (moyenne: ${formatAmount(avgAmount, expense.currency)})`
                    });
                }
            });
        });

        return anomalies;
    }

    // Predictions
    predictFutureExpenses(userId, days = 30) {
        const expenses = this.getExpenses(userId);
        const predictions = [];

        // Group by category and analyze patterns
        const byCategory = groupBy(expenses, 'category');

        Object.keys(byCategory).forEach(category => {
            const categoryExpenses = byCategory[category];
            if (categoryExpenses.length < config.ai.minHistoryForPrediction) return;

            // Calculate weekly/monthly patterns
            const totalAmount = sum(categoryExpenses, 'amount');
            const daysSinceFirst = getDaysInRange(
                categoryExpenses[categoryExpenses.length - 1].date,
                categoryExpenses[0].date
            );

            const dailyAverage = totalAmount / daysSinceFirst;
            const predictedAmount = dailyAverage * days;

            predictions.push({
                category,
                predictedAmount,
                confidence: Math.min(0.9, categoryExpenses.length / 20), // Higher confidence with more data
                basedOnExpenses: categoryExpenses.length,
                currency: categoryExpenses[0].currency
            });
        });

        return predictions.sort((a, b) => b.predictedAmount - a.predictedAmount);
    }

    // Private methods
    _saveUsers() {
        setLocalStorage(config.storage.users, this.users);
    }

    _saveExpenses() {
        setLocalStorage(config.storage.expenses, this.expenses);
    }

    _saveBudgets() {
        setLocalStorage(config.storage.budgets, this.budgets);
    }

    _saveGoals() {
        setLocalStorage(config.storage.goals, this.goals);
    }

    _createDefaultBudgets(userId) {
        const defaultBudgets = [
            { category: 'alimentation', amount: 300, currency: 'EUR' },
            { category: 'transport', amount: 150, currency: 'EUR' },
            { category: 'loisirs', amount: 100, currency: 'EUR' }
        ];

        const user = this.users.find(u => u.id === userId);
        const currency = user?.defaultCurrency || 'XOF';

        // Adjust amounts based on currency
        const multipliers = { XOF: 200, EUR: 1, USD: 1.2, GBP: 0.85, JPY: 110, NGN: 450, GHS: 6 };
        const multiplier = multipliers[currency] || 1;

        defaultBudgets.forEach(budget => {
            this.setBudget(userId, budget.category, budget.amount * multiplier, currency);
        });
    }

    _checkBudgetAlerts(userId, newExpense) {
        const budget = this.budgets.find(b =>
            b.userId === userId &&
            b.category === newExpense.category &&
            b.currency === newExpense.currency
        );

        if (!budget) return;

        const usage = this.getBudgetUsage(userId, newExpense.category, newExpense.currency);

        budget.alertThresholds.forEach(threshold => {
            if (usage.percentage >= threshold * 100 && usage.percentage - (newExpense.amount / budget.amount * 100) < threshold * 100) {
                // Budget threshold crossed
                let message;
                if (threshold === 1.0) {
                    message = `Budget ${getCategoryLabel(newExpense.category)} dépassé! (${formatAmount(usage.spent, newExpense.currency)} / ${formatAmount(budget.amount, newExpense.currency)})`;
                } else {
                    message = `${threshold * 100}% du budget ${getCategoryLabel(newExpense.category)} atteint (${formatAmount(usage.spent, newExpense.currency)} / ${formatAmount(budget.amount, newExpense.currency)})`;
                }

                setTimeout(() => showNotification(message, threshold === 1.0 ? 'error' : 'warning'), 500);
            }
        });
    }

    initializeDemoData() {
        if (this.users.length === 0) {
            // Create demo user
            const demoUser = this.register('Utilisateur Demo', 'demo@pocheo.com', 'demo123', 'XOF');

            // Add demo expenses with multiple currencies
            const categories = Object.keys(config.categories);
            const currencies = ['XOF', 'EUR', 'USD', 'GBP', 'JPY', 'NGN', 'GHS'];

            const descriptions = {
                'XOF': ['Courses marché', 'Transport Lomé', 'Loyer mensuel', 'Pharmacie', 'Resto local', 'Taxi moto'],
                'EUR': ['Restaurant Paris', 'Taxi aéroport', 'Hôtel Europe', 'Shopping', 'Carrefour', 'Métro'],
                'USD': ['Amazon achat', 'Uber US', 'Airbnb NY', 'Apple Store', 'Starbucks', 'Walmart'],
                'GBP': ['Lunch Londres', 'Underground', 'Booking.com', 'Tesco', 'Pub', 'NHS'],
                'JPY': ['Ramen Tokyo', 'JR Pass', 'Ryokan Kyoto', 'Konbini', '7-Eleven', 'Sushi'],
                'NGN': ['Suya Lagos', 'Okada ride', 'Hotel Abuja', 'MTN recharge', 'Market', 'Danfo'],
                'GHS': ['Banku Accra', 'Trotro fare', 'Guesthouse', 'Vodafone credit', 'Chop bar', 'Taxi']
            };

            for (let i = 0; i < 50; i++) {
                const daysAgo = Math.floor(Math.random() * 60);
                const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
                const currency = currencies[Math.floor(Math.random() * currencies.length)];
                const category = categories[Math.floor(Math.random() * categories.length)];
                const currencyDescriptions = descriptions[currency];

                // Adjust amounts based on currency
                let baseAmount;
                switch (currency) {
                    case 'XOF': baseAmount = Math.round(Math.random() * 50000 + 1000); break;
                    case 'EUR': baseAmount = Math.round((Math.random() * 100 + 5) * 100) / 100; break;
                    case 'USD': baseAmount = Math.round((Math.random() * 120 + 5) * 100) / 100; break;
                    case 'GBP': baseAmount = Math.round((Math.random() * 80 + 5) * 100) / 100; break;
                    case 'JPY': baseAmount = Math.round(Math.random() * 15000 + 500); break;
                    case 'NGN': baseAmount = Math.round(Math.random() * 25000 + 1000); break;
                    case 'GHS': baseAmount = Math.round((Math.random() * 500 + 20) * 100) / 100; break;
                    default: baseAmount = Math.round((Math.random() * 100 + 5) * 100) / 100;
                }

                const hour = Math.floor(Math.random() * 24);
                const minute = Math.floor(Math.random() * 60);

                this.expenses.push({
                    id: Date.now() + i + Math.random(),
                    userId: demoUser.user.id,
                    amount: baseAmount,
                    currency: currency,
                    category: category,
                    description: currencyDescriptions[Math.floor(Math.random() * currencyDescriptions.length)],
                    date: date.toISOString().split('T')[0],
                    time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
                    createdAt: date.toISOString(),
                    updatedAt: date.toISOString()
                });
            }

            this._saveExpenses();

            // Create demo goals
            this.createGoal(demoUser.user.id, 'Voyage en Europe', 1500, 'EUR', '2025-12-31', 'Économiser pour des vacances');
            this.createGoal(demoUser.user.id, 'Nouveau téléphone', 800, 'USD', '2025-06-30', 'iPhone 15 Pro');

            console.log('Demo data initialized - Login: demo@pocheo.com / demo123');
        }
    }
}

// Initialize API instance
const api = new PocheoAPI();