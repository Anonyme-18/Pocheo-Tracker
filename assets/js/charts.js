// Charts management for Pocheo Tracker

class ChartsManager {
    constructor() {
        this.chartInstances = {};
        this.defaultOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        };
    }

    // Destroy existing chart if it exists
    destroyChart(chartId) {
        if (this.chartInstances[chartId]) {
            this.chartInstances[chartId].destroy();
            delete this.chartInstances[chartId];
        }
    }

    // Create category distribution chart (doughnut)
    createCategoryChart(canvasId, expenses) {
        this.destroyChart(canvasId);

        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');

        // Group expenses by category and currency
        const categoryData = {};
        expenses.forEach(expense => {
            const key = `${expense.category}_${expense.currency}`;
            categoryData[key] = (categoryData[key] || 0) + expense.amount;
        });

        if (Object.keys(categoryData).length === 0) {
            this.showEmptyChart(ctx, 'Aucune dépense à afficher');
            return null;
        }

        const labels = Object.keys(categoryData).map(key => {
            const [category, currency] = key.split('_');
            return `${getCategoryLabel(category)} (${currency})`;
        });

        const data = Object.values(categoryData);
        const colors = getColorPalette(data.length);

        this.chartInstances[canvasId] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [{
                    data,
                    backgroundColor: colors,
                    borderColor: colors.map(color => color + '80'),
                    borderWidth: 2,
                    hoverOffset: 4
                }]
            },
            options: {
                ...this.defaultOptions,
                plugins: {
                    ...this.defaultOptions.plugins,
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${percentage}%`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });

        return this.chartInstances[canvasId];
    }

    // Create trend chart (line)
    createTrendChart(canvasId, expenses, days = 7) {
        this.destroyChart(canvasId);

        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');

        // Prepare data for last N days
        const dates = [];
        const dailyTotalsByCurrency = {};

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const displayDate = date.toLocaleDateString('fr-FR', {
                weekday: 'short',
                day: 'numeric',
                month: 'short'
            });

            dates.push(displayDate);

            // Get expenses for this date
            const dayExpenses = expenses.filter(e => e.date === dateStr);

            dayExpenses.forEach(expense => {
                if (!dailyTotalsByCurrency[expense.currency]) {
                    dailyTotalsByCurrency[expense.currency] = new Array(days).fill(0);
                }
                dailyTotalsByCurrency[expense.currency][days - 1 - i] += expense.amount;
            });
        }

        if (Object.keys(dailyTotalsByCurrency).length === 0) {
            this.showEmptyChart(ctx, 'Aucune dépense sur cette période');
            return null;
        }

        const datasets = Object.keys(dailyTotalsByCurrency).map((currency, index) => {
            const colors = getColorPalette(Object.keys(dailyTotalsByCurrency).length);
            return {
                label: `${config.currencies[currency]?.name || currency}`,
                data: dailyTotalsByCurrency[currency],
                borderColor: colors[index],
                backgroundColor: colors[index] + '20',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: colors[index],
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            };
        });

        this.chartInstances[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: dates,
                datasets
            },
            options: {
                ...this.defaultOptions,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function (value) {
                                return Math.round(value);
                            }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                    }
                }
            }
        });

        return this.chartInstances[canvasId];
    }

    // Create budget usage chart (horizontal bar)
    createBudgetChart(canvasId, budgetUsages) {
        this.destroyChart(canvasId);

        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');

        if (budgetUsages.length === 0) {
            this.showEmptyChart(ctx, 'Aucun budget configuré');
            return null;
        }

        const labels = budgetUsages.map(b => getCategoryLabel(b.category));
        const data = budgetUsages.map(b => b.percentage);
        const backgroundColors = budgetUsages.map(b => {
            if (b.isOverBudget) return '#ef4444';
            if (b.percentage > 80) return '#f59e0b';
            return '#10b981';
        });

        this.chartInstances[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Budget utilisé (%)',
                    data,
                    backgroundColor: backgroundColors,
                    borderColor: backgroundColors,
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false,
                }]
            },
            options: {
                ...this.defaultOptions,
                indexAxis: 'y',
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 120,
                        ticks: {
                            callback: function (value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const usage = budgetUsages[context.dataIndex];
                                return [
                                    `${context.label}: ${context.parsed.x.toFixed(1)}%`,
                                    `Dépensé: ${formatAmount(usage.spent, usage.currency)}`,
                                    `Budget: ${formatAmount(usage.budgetAmount, usage.currency)}`
                                ];
                            }
                        }
                    }
                }
            }
        });

        return this.chartInstances[canvasId];
    }

    // Create monthly comparison chart
    createMonthlyComparisonChart(canvasId, currentMonth, previousMonth) {
        this.destroyChart(canvasId);

        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');

        // Group by categories
        const currentByCategory = groupBy(currentMonth, 'category');
        const previousByCategory = groupBy(previousMonth, 'category');

        const allCategories = new Set([
            ...Object.keys(currentByCategory),
            ...Object.keys(previousByCategory)
        ]);

        const labels = Array.from(allCategories).map(cat => getCategoryLabel(cat));
        const currentData = Array.from(allCategories).map(cat =>
            sum(currentByCategory[cat] || [], 'amount')
        );
        const previousData = Array.from(allCategories).map(cat =>
            sum(previousByCategory[cat] || [], 'amount')
        );

        this.chartInstances[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Ce mois',
                    data: currentData,
                    backgroundColor: '#10b981',
                    borderColor: '#059669',
                    borderWidth: 1,
                    borderRadius: 4
                }, {
                    label: 'Mois précédent',
                    data: previousData,
                    backgroundColor: '#6b7280',
                    borderColor: '#4b5563',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                ...this.defaultOptions,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    tooltip: {
                        callbacks: {
                            afterLabel: function (context) {
                                const currentValue = currentData[context.dataIndex];
                                const previousValue = previousData[context.dataIndex];

                                if (previousValue > 0) {
                                    const change = percentageChange(previousValue, currentValue);
                                    const arrow = change > 0 ? '↗️' : change < 0 ? '↘️' : '➡️';
                                    return `${arrow} ${Math.abs(change).toFixed(1)}%`;
                                }
                                return '';
                            }
                        }
                    }
                }
            }
        });

        return this.chartInstances[canvasId];
    }

    // Create expense timeline chart
    createTimelineChart(canvasId, expenses, timeRange = 'week') {
        this.destroyChart(canvasId);

        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');

        // Filter expenses by time range
        const dateRange = getDateRange(timeRange);
        const filteredExpenses = expenses.filter(e =>
            e.date >= dateRange.start && e.date <= dateRange.end
        );

        if (filteredExpenses.length === 0) {
            this.showEmptyChart(ctx, 'Aucune dépense sur cette période');
            return null;
        }

        // Group by date
        const expensesByDate = groupBy(filteredExpenses, 'date');
        const dates = Object.keys(expensesByDate).sort();

        const data = dates.map(date => ({
            x: date,
            y: sum(expensesByDate[date], 'amount')
        }));

        this.chartInstances[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                datasets: [{
                    label: 'Dépenses quotidiennes',
                    data: data,
                    borderColor: '#10b981',
                    backgroundColor: '#10b98120',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                ...this.defaultOptions,
                scales: {
                    x: {
                        type: 'time',
                        time: {
                            unit: 'day',
                            displayFormats: {
                                day: 'MMM DD'
                            }
                        }
                    },
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

        return this.chartInstances[canvasId];
    }

    // Create goals progress chart
    createGoalsChart(canvasId, goals) {
        this.destroyChart(canvasId);

        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');

        if (goals.length === 0) {
            this.showEmptyChart(ctx, 'Aucun objectif défini');
            return null;
        }

        const labels = goals.map(g => truncateText(g.name, 20));
        const progressData = goals.map(g => (g.currentAmount / g.targetAmount) * 100);
        const colors = goals.map(g => g.isCompleted ? '#10b981' : '#3b82f6');

        this.chartInstances[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Progression (%)',
                    data: progressData,
                    backgroundColor: colors,
                    borderColor: colors,
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                }]
            },
            options: {
                ...this.defaultOptions,
                indexAxis: 'y',
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function (value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const goal = goals[context.dataIndex];
                                return [
                                    `${goal.name}`,
                                    `Progression: ${context.parsed.x.toFixed(1)}%`,
                                    `Actuel: ${formatAmount(goal.currentAmount, goal.currency)}`,
                                    `Objectif: ${formatAmount(goal.targetAmount, goal.currency)}`
                                ];
                            }
                        }
                    }
                }
            }
        });

        return this.chartInstances[canvasId];
    }

    // Show empty chart placeholder
    showEmptyChart(ctx, message) {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
            message,
            ctx.canvas.width / 2,
            ctx.canvas.height / 2
        );
    }

    // Update chart data
    updateChart(chartId, newData) {
        const chart = this.chartInstances[chartId];
        if (!chart) return;

        chart.data = newData;
        chart.update('active');
    }

    // Resize all charts
    resizeCharts() {
        Object.values(this.chartInstances).forEach(chart => {
            chart.resize();
        });
    }

    // Export chart as image
    exportChart(chartId, filename = 'chart') {
        const chart = this.chartInstances[chartId];
        if (!chart) return;

        const url = chart.toBase64Image();
        const link = document.createElement('a');
        link.download = `${filename}.png`;
        link.href = url;
        link.click();
    }

    // Destroy all charts
    destroyAllCharts() {
        Object.keys(this.chartInstances).forEach(chartId => {
            this.destroyChart(chartId);
        });
    }
}

// Initialize charts manager
const chartsManager = new ChartsManager();

// Handle window resize
window.addEventListener('resize', debounce(() => {
    chartsManager.resizeCharts();
}, 300));