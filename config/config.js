// Configuration file for Pocheo Tracker

const config = {
    // API Configuration
    api: {

        geminiApiKey: 'AIzaSyBNl6mRWsFyFyinvw81TJEMO3EMyF5snss', // TODO: Add your Gemini API key here
        geminiEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
    },

    // App Configuration
    app: {
        name: 'Pocheo Tracker',
        version: '2.0.0',
        defaultCurrency: 'XOF',
        maxProfileImageSize: 5 * 1024 * 1024, // 5MB
        supportedImageTypes: ['image/jpeg', 'image/png', 'image/webp']
    },

    // Currency Configuration
    currencies: {
        XOF: { name: 'FCFA (Franc CFA)', symbol: 'CFA', position: 'after', locale: 'fr-FR' },
        EUR: { name: 'Euro', symbol: '€', position: 'before', locale: 'fr-FR' },
        USD: { name: 'Dollar US', symbol: '$', position: 'before', locale: 'en-US' },
        GBP: { name: 'Livre Sterling', symbol: '£', position: 'before', locale: 'en-GB' },
        JPY: { name: 'Yen Japonais', symbol: '¥', position: 'before', locale: 'ja-JP' },
        NGN: { name: 'Naira Nigérian', symbol: '₦', position: 'before', locale: 'en-NG' },
        GHS: { name: 'Cedi Ghanéen', symbol: 'GH₵', position: 'before', locale: 'en-GH' }
    },

    // Categories Configuration
    categories: {
        'alimentation': {
            label: 'Alimentation',
            icon: '🍔',
            color: 'emerald',
            keywords: ['restaurant', 'café', 'nourriture', 'repas', 'courses', 'marché', 'supermarché', 'boulangerie', 'pizzeria', 'fastfood', 'mcdo', 'kfc', 'subway', 'pizza', 'burger', 'sandwich', 'petit-déjeuner', 'déjeuner', 'dîner', 'snack', 'boisson', 'eau', 'jus', 'soda', 'alcool', 'vin', 'bière', 'épicerie', 'alimentation', 'carrefour', 'auchan', 'leclerc', 'casino', 'monoprix']
        },
        'transport': {
            label: 'Transport',
            icon: '🚗',
            color: 'cyan',
            keywords: ['uber', 'taxi', 'bus', 'métro', 'train', 'avion', 'essence', 'parking', 'péage', 'carburant', 'station service', 'transport', 'voyage', 'flight', 'aéroport', 'sncf', 'ratp', 'vélo', 'scooter', 'moto', 'voiture', 'location', 'autoroute', 'tramway', 'rer', 'navigo', 'pass', 'ticket', 'billet']
        },
        'logement': {
            label: 'Logement',
            icon: '🏠',
            color: 'purple',
            keywords: ['loyer', 'électricité', 'eau', 'gaz', 'internet', 'téléphone', 'assurance', 'charges', 'maintenance', 'réparation', 'mobilier', 'décoration', 'ménage', 'edf', 'engie', 'veolia', 'orange', 'sfr', 'free', 'bouygues', 'logement', 'appartement', 'maison', 'résidence', 'syndic', 'copropriété']
        },
        'santé': {
            label: 'Santé',
            icon: '💊',
            color: 'amber',
            keywords: ['pharmacie', 'médecin', 'dentiste', 'hôpital', 'clinique', 'médicament', 'consultation', 'analyses', 'radio', 'opération', 'soins', 'mutuelle', 'santé', 'docteur', 'infirmier', 'kiné', 'ostéopathe', 'ophtalmologue', 'cardiologue', 'gynécologue', 'pédiatre', 'urgences', 'laboratoire']
        },
        'loisirs': {
            label: 'Loisirs',
            icon: '🎮',
            color: 'red',
            keywords: ['cinéma', 'théâtre', 'concert', 'sport', 'gym', 'livre', 'magazine', 'jeu', 'sortie', 'bar', 'discothèque', 'vacances', 'loisir', 'divertissement', 'netflix', 'spotify', 'youtube', 'gaming', 'console', 'steam', 'playstation', 'xbox', 'nintendo', 'match', 'spectacle', 'festival', 'exposition', 'musée']
        },
        'shopping': {
            label: 'Shopping',
            icon: '🛍️',
            color: 'pink',
            keywords: ['vêtement', 'chaussure', 'accessoire', 'bijou', 'cosmétique', 'parfum', 'shopping', 'magasin', 'boutique', 'mode', 'beauté', 'coiffeur', 'manucure', 'h&m', 'zara', 'uniqlo', 'nike', 'adidas', 'sephora', 'douglas', 'galeries lafayette', 'printemps', 'fnac', 'darty']
        },
        'education': {
            label: 'Éducation',
            icon: '📚',
            color: 'indigo',
            keywords: ['école', 'université', 'formation', 'cours', 'livre', 'fourniture', 'étude', 'diplôme', 'certification', 'apprentissage', 'école', 'collège', 'lycée', 'fac', 'master', 'doctorat', 'stage', 'séminaire', 'conférence', 'tutorat', 'soutien scolaire']
        },
        'autres': {
            label: 'Autres',
            icon: '📦',
            color: 'gray',
            keywords: []
        }
    },

    // AI Configuration
    ai: {
        // Thresholds for anomaly detection
        anomalyThreshold: 3, // 3x higher than usual
        predictionDays: 30, // Predict 30 days ahead
        minHistoryForPrediction: 5, // Need at least 5 similar expenses

        // Coaching configuration
        coachingEnabled: true,
        proactiveAdviceThreshold: 0.8, // 80% of budget reached

        // Categorization confidence threshold
        categorizationConfidence: 0.7
    },

    // Budget Configuration
    budget: {
        defaultPeriod: 'monthly', // monthly, weekly, yearly
        alertThresholds: [0.5, 0.8, 1.0], // 50%, 80%, 100%
        savingsGoalMinimum: 50 // Minimum savings goal amount
    },

    // Local Storage Keys
    storage: {
        users: 'pocheo_users',
        expenses: 'pocheo_expenses',
        budgets: 'pocheo_budgets',
        goals: 'pocheo_goals',
        currentUser: 'pocheo_current_user',
        aiCache: 'pocheo_ai_cache'
    },

    // UI Configuration
    ui: {
        itemsPerPage: 20,
        animationDuration: 300,
        notificationDuration: 5000,
        chartColors: [
            '#10b981', '#06b6d4', '#8b5cf6', '#f59e0b', '#ef4444',
            '#6b7280', '#84cc16', '#f97316', '#ec4899', '#14b8a6',
            '#8b5a3c', '#6366f1', '#d946ef', '#06b6d4', '#84cc16'
        ]
    },

    // Feature Flags
    features: {
        aiCategorization: true,
        budgetPredictions: true,
        anomalyDetection: true,
        exportFunctionality: true,
        profilePicture: true,
        multiCurrency: true,
        darkMode: false, // Future feature
        notifications: true
    }
};