// AI Service using Gemini API for Pocheo Tracker

class AIService {
    constructor() {
        this.apiKey = config.api.geminiApiKey;
        this.endpoint = config.api.geminiEndpoint;
        this.cache = getLocalStorage(config.storage.aiCache, {});
    }

    // Main AI categorization function
    async categorizeExpense(description) {
        if (!description || description.trim().length < 2) {
            return { category: 'autres', confidence: 0 };
        }

        // Check cache first
        const cacheKey = `categorize_${description.toLowerCase().trim()}`;
        if (this.cache[cacheKey]) {
            return this.cache[cacheKey];
        }

        // Try keyword-based categorization first (faster)
        const keywordResult = this.categorizeByKeywords(description);
        if (keywordResult.confidence >= config.ai.categorizationConfidence) {
            this.cache[cacheKey] = keywordResult;
            this.saveCache();
            return keywordResult;
        }

        // Fall back to AI categorization for complex cases
        if (this.apiKey && this.apiKey !== 'YOUR_GEMINI_API_KEY_HERE') {
            try {
                const aiResult = await this.categorizeWithAI(description);
                this.cache[cacheKey] = aiResult;
                this.saveCache();
                return aiResult;
            } catch (error) {
                console.warn('AI categorization failed, using keywords:', error);
            }
        }

        // Return keyword result as fallback
        return keywordResult;
    }

    // Keyword-based categorization
    categorizeByKeywords(description) {
        const lowerDesc = description.toLowerCase().trim();
        let bestMatch = { category: 'autres', confidence: 0 };

        for (const [category, config] of Object.entries(config.categories)) {
            if (config.keywords && config.keywords.length > 0) {
                const matchingKeywords = config.keywords.filter(keyword =>
                    lowerDesc.includes(keyword.toLowerCase())
                );

                if (matchingKeywords.length > 0) {
                    // Calculate confidence based on keyword matches
                    const confidence = Math.min(0.95, matchingKeywords.length / config.keywords.length + 0.3);

                    if (confidence > bestMatch.confidence) {
                        bestMatch = { category, confidence };
                    }
                }
            }
        }

        return bestMatch;
    }

    // AI-based categorization using Gemini
    async categorizeWithAI(description) {
        const prompt = `Catégorise cette dépense dans l'une des catégories suivantes et donne un score de confiance (0-1):

Catégories disponibles:
- alimentation: nourriture, restaurants, courses, marchés
- transport: taxi, bus, train, essence, parking
- logement: loyer, électricité, eau, internet, charges
- santé: médecin, pharmacie, médicaments, soins
- loisirs: cinéma, sport, sorties, divertissement
- shopping: vêtements, accessoires, cosmétiques
- education: école, formations, livres, cours
- autres: tout le reste

Description de la dépense: "${description}"

Réponds uniquement au format JSON: {"category": "nom_categorie", "confidence": 0.xx}`;

        try {
            const response = await fetch(`${this.endpoint}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }]
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

            if (textResponse) {
                const jsonMatch = textResponse.match(/\{[^}]+\}/);
                if (jsonMatch) {
                    const result = JSON.parse(jsonMatch[0]);

                    // Validate category exists
                    if (config.categories[result.category]) {
                        return {
                            category: result.category,
                            confidence: Math.max(0, Math.min(1, result.confidence))
                        };
                    }
                }
            }
        } catch (error) {
            console.error('AI categorization error:', error);
        }

        return { category: 'autres', confidence: 0.1 };
    }

    // Generate financial insights and advice
    async generateFinancialAdvice(userId) {
        if (!this.apiKey || this.apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
            return this.generateBasicAdvice(userId);
        }

        try {
            const expenses = api.getExpenses(userId);
            const analytics = api.getExpenseAnalytics(userId, 'month');
            const budgets = api.getBudgets(userId);
            const anomalies = api.detectAnomalies(userId);

            const context = this.prepareFinancialContext(expenses, analytics, budgets, anomalies);
            const advice = await this.getAIAdvice(context);

            return advice;
        } catch (error) {
            console.error('AI advice generation failed:', error);
            return this.generateBasicAdvice(userId);
        }
    }

    prepareFinancialContext(expenses, analytics, budgets, anomalies) {
        const recentExpenses = expenses.slice(0, 10);
        const topCategories = analytics.byCategory.slice(0, 3);

        return {
            totalExpenses: analytics.totalExpenses,
            averagePerDay: analytics.averagePerDay,
            topCategories: topCategories.map(cat => ({
                category: getCategoryLabel(cat.category),
                amount: cat.total,
                currency: cat.currency
            })),
            recentExpenses: recentExpenses.map(exp => ({
                description: exp.description,
                category: getCategoryLabel(exp.category),
                amount: exp.amount,
                currency: exp.currency,
                date: exp.date
            })),
            budgetStatus: budgets.map(budget => {
                const usage = api.getBudgetUsage(userId, budget.category, budget.currency);
                return {
                    category: getCategoryLabel(budget.category),
                    budgetAmount: budget.amount,
                    spent: usage.spent,
                    percentage: usage.percentage,
                    isOverBudget: usage.isOverBudget
                };
            }),
            anomaliesCount: anomalies.length,
            hasHighAnomalies: anomalies.some(a => a.severity === 'high')
        };
    }

    async getAIAdvice(context) {
        const prompt = `En tant qu'expert financier, analyse cette situation et donne des conseils personnalisés et constructifs:

CONTEXTE FINANCIER:
- Nombre de dépenses ce mois: ${context.totalExpenses}
- Moyenne par jour: ${context.averagePerDay.toFixed(2)}
- Principales catégories: ${context.topCategories.map(c => `${c.category} (${c.amount} ${c.currency})`).join(', ')}
- État des budgets: ${context.budgetStatus.map(b => `${b.category}: ${b.percentage.toFixed(1)}% utilisé`).join(', ')}
- Anomalies détectées: ${context.anomaliesCount}

Donne 3-4 conseils pratiques et bienveillants, sans être moralisateur. Concentre-toi sur des actions concrètes. Réponds en français, de manière amicale et encourageante.`;

        const response = await fetch(`${this.endpoint}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const advice = data.candidates?.[0]?.content?.parts?.[0]?.text;

        return advice || 'Continuez à suivre vos dépenses régulièrement pour maintenir une bonne santé financière.';
    }

    generateBasicAdvice(userId) {
        const expenses = api.getExpenses(userId);
        const analytics = api.getExpenseAnalytics(userId, 'month');
        const budgets = api.getBudgets(userId);

        const advice = [];

        // Budget analysis
        const overBudgetCategories = budgets.filter(budget => {
            const usage = api.getBudgetUsage(userId, budget.category, budget.currency);
            return usage.isOverBudget;
        });

        if (overBudgetCategories.length > 0) {
            advice.push(`💡 Vous avez dépassé ${overBudgetCategories.length} budget(s) ce mois. Considérez réviser vos budgets ou réduire ces dépenses.`);
        }

        // Top category advice
        if (analytics.mostExpensiveCategory) {
            const cat = analytics.mostExpensiveCategory;
            advice.push(`📊 ${getCategoryLabel(cat.category)} est votre principale dépense. Cherchez des moyens d'optimiser cette catégorie.`);
        }

        // Frequency advice
        if (analytics.totalExpenses > 0) {
            const dailyAvg = analytics.averagePerDay;
            if (dailyAvg > 50) {
                advice.push(`⚡ Vous dépensez en moyenne ${dailyAvg.toFixed(0)} par jour. Essayez de fixer un objectif quotidien plus bas.`);
            }
        }

        // Positive reinforcement
        if (advice.length === 0) {
            advice.push(`✨ Vos finances semblent bien gérées ! Continuez ce bon travail et pensez à épargner pour vos objectifs.`);
        }

        return advice.join('\n\n');
    }

    // Predict future expenses
    async predictExpenses(userId, category, days = 30) {
        const expenses = api.getExpenses(userId, { category });

        if (expenses.length < config.ai.minHistoryForPrediction) {
            return {
                prediction: 0,
                confidence: 0,
                message: 'Pas assez d\'historique pour une prédiction fiable'
            };
        }

        // Calculate trends
        const amounts = expenses.slice(0, 20).map(e => e.amount);
        const average = amounts.reduce((a, b) => a + b, 0) / amounts.length;
        const trend = this.calculateTrend(amounts);

        // Basic prediction (can be enhanced with AI)
        const basePrediction = (average * days) / 30;
        const trendAdjustment = basePrediction * trend * 0.1;
        const prediction = Math.max(0, basePrediction + trendAdjustment);

        const confidence = Math.min(0.9, expenses.length / 50);

        return {
            prediction: Math.round(prediction * 100) / 100,
            confidence,
            message: `Basé sur ${expenses.length} dépenses similaires`
        };
    }

    calculateTrend(amounts) {
        if (amounts.length < 2) return 0;

        const recentAvg = amounts.slice(0, Math.floor(amounts.length / 2)).reduce((a, b) => a + b, 0) / Math.floor(amounts.length / 2);
        const olderAvg = amounts.slice(Math.floor(amounts.length / 2)).reduce((a, b) => a + b, 0) / Math.ceil(amounts.length / 2);

        if (olderAvg === 0) return 0;
        return (recentAvg - olderAvg) / olderAvg;
    }

    // Simulate scenario impact
    simulateScenario(userId, newExpense) {
        const currentBudgets = api.getBudgets(userId);
        const results = {
            budgetImpact: [],
            goalImpact: [],
            recommendations: []
        };

        // Check budget impact
        currentBudgets.forEach(budget => {
            if (budget.category === newExpense.category && budget.currency === newExpense.currency) {
                const currentUsage = api.getBudgetUsage(userId, budget.category, budget.currency);
                const newSpent = currentUsage.spent + newExpense.amount;
                const newPercentage = (newSpent / budget.amount) * 100;

                results.budgetImpact.push({
                    category: getCategoryLabel(budget.category),
                    currentPercentage: currentUsage.percentage,
                    newPercentage,
                    willExceed: newSpent > budget.amount,
                    excessAmount: Math.max(0, newSpent - budget.amount)
                });
            }
        });

        // Check goal impact (simplified)
        const goals = api.getGoals(userId);
        goals.forEach(goal => {
            if (goal.currency === newExpense.currency && !goal.isCompleted) {
                const remainingForGoal = goal.targetAmount - goal.currentAmount;
                const daysToDeadline = getDaysInRange(new Date().toISOString().split('T')[0], goal.deadline);
                const dailyRequiredSavings = remainingForGoal / Math.max(1, daysToDeadline);

                if (newExpense.amount > dailyRequiredSavings) {
                    results.goalImpact.push({
                        goalName: goal.name,
                        potentialDelay: Math.ceil(newExpense.amount / dailyRequiredSavings),
                        impact: 'Cette dépense pourrait retarder votre objectif'
                    });
                }
            }
        });

        // Generate recommendations
        if (results.budgetImpact.some(b => b.willExceed)) {
            results.recommendations.push('Cette dépense dépasserait votre budget. Considérez attendre ou ajuster le montant.');
        }

        if (results.goalImpact.length > 0) {
            results.recommendations.push('Cette dépense pourrait impacter vos objectifs d\'épargne.');
        }

        if (results.recommendations.length === 0) {
            results.recommendations.push('Cette dépense semble raisonnable par rapport à vos budgets actuels.');
        }

        return results;
    }

    saveCache() {
        setLocalStorage(config.storage.aiCache, this.cache);
    }

    clearCache() {
        this.cache = {};
        this.saveCache();
    }
}

// Initialize AI service
const aiService = new AIService();

// AI-related UI functions
function closeAICoach() {
    document.getElementById('ai-coach-modal').classList.add('hidden');
}

async function showAICoach() {
    if (!currentUser) return;

    const modal = document.getElementById('ai-coach-modal');
    const content = document.getElementById('ai-coach-content');

    content.innerHTML = `
        <div class="text-center">
            <div class="loading-dots">
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
                <div class="loading-dot"></div>
            </div>
            <p class="mt-2 text-gray-600">L'IA analyse vos données...</p>
        </div>
    `;

    modal.classList.remove('hidden');

    try {
        const advice = await aiService.generateFinancialAdvice(currentUser.id);
        const predictions = api.predictFutureExpenses(currentUser.id);
        const anomalies = api.detectAnomalies(currentUser.id);

        content.innerHTML = `
            <div class="space-y-6">
                <div class="bg-gradient-to-r from-emerald-50 to-cyan-50 rounded-lg p-6">
                    <h4 class="font-semibold text-gray-800 mb-3">💡 Conseils personnalisés</h4>
                    <div class="text-gray-700 whitespace-pre-line">${advice}</div>
                </div>

                ${predictions.length > 0 ? `
                    <div class="bg-blue-50 rounded-lg p-4">
                        <h4 class="font-semibold text-blue-800 mb-3">📈 Prédictions</h4>
                        <div class="space-y-2">
                            ${predictions.slice(0, 3).map(p => `
                                <div class="flex justify-between items-center">
                                    <span class="text-blue-700">${getCategoryLabel(p.category)}</span>
                                    <span class="font-medium">${formatAmount(p.predictedAmount, p.currency)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                ${anomalies.length > 0 ? `
                    <div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
                        <h4 class="font-semibold text-amber-800 mb-2">⚠️ Points d'attention</h4>
                        <p class="text-amber-700">${anomalies.length} dépense(s) inhabituelle(s) détectée(s)</p>
                        <button onclick="showAnomalies(${JSON.stringify(anomalies).replace(/"/g, '&quot;')})" class="text-amber-600 hover:text-amber-800 text-sm underline mt-2">
                            Voir les détails
                        </button>
                    </div>
                ` : ''}

                <div class="flex justify-end space-x-3">
                    <button onclick="closeAICoach()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition">
                        Fermer
                    </button>
                    <button onclick="showPage('expenses')" class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
                        Voir mes dépenses
                    </button>
                </div>
            </div>
        `;
    } catch (error) {
        content.innerHTML = `
            <div class="text-center text-red-600">
                <p>Erreur lors de l'analyse. Veuillez réessayer plus tard.</p>
                <button onclick="closeAICoach()" class="mt-4 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition">
                    Fermer
                </button>
            </div>
        `;
    }
}

// Auto-categorization for expense forms
async function handleDescriptionInput(descriptionField, categoryField) {
    const description = descriptionField.value.trim();

    if (description.length < 3) return;

    // Debounce to avoid too many API calls
    if (handleDescriptionInput.timeout) {
        clearTimeout(handleDescriptionInput.timeout);
    }

    handleDescriptionInput.timeout = setTimeout(async () => {
        try {
            const result = await aiService.categorizeExpense(description);

            if (result.confidence >= config.ai.categorizationConfidence) {
                categoryField.value = result.category;

                // Show confidence indicator
                const existingIndicator = categoryField.parentNode.querySelector('.ai-confidence');
                if (existingIndicator) existingIndicator.remove();

                const indicator = document.createElement('div');
                indicator.className = 'ai-confidence text-xs text-emerald-600 mt-1';
                indicator.innerHTML = `🤖 Catégorie suggérée automatiquement (${Math.round(result.confidence * 100)}%)`;
                categoryField.parentNode.appendChild(indicator);

                setTimeout(() => indicator.remove(), 5000);
            }
        } catch (error) {
            console.warn('Auto-categorization failed:', error);
        }
    }, 500);
}