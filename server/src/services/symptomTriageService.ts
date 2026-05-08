/**
 * Rule-based AI Symptom Triage Service
 * Maps keyword sets to departments and urgency levels.
 * No external APIs needed — runs fully server-side.
 */

interface TriageRule {
    keywords: string[];
    department: string;
    urgency: 'Emergency' | 'Urgent' | 'Normal';
    reasoning: string;
}

const TRIAGE_RULES: TriageRule[] = [
    {
        keywords: ['chest pain', 'chest ache', 'heart', 'palpitation', 'irregular heartbeat', 'shortness of breath', 'breathing difficulty', 'breath', 'cardiac'],
        department: 'Cardiology',
        urgency: 'Emergency',
        reasoning: 'Cardiac symptoms detected — immediate cardiology evaluation recommended.',
    },
    {
        keywords: ['ear', 'hearing', 'ear pain', 'blocked ear', 'ringing', 'tinnitus', 'throat', 'sore throat', 'tonsil', 'sinus', 'nose bleed', 'nasal', 'sneezing', 'voice hoarse'],
        department: 'ENT',
        urgency: 'Normal',
        reasoning: 'ENT-related symptoms detected.',
    },
    {
        keywords: ['bone', 'joint', 'knee', 'shoulder', 'fracture', 'sprain', 'back pain', 'spine', 'hip', 'ankle', 'wrist', 'arm pain', 'leg pain', 'swollen joint', 'muscle'],
        department: 'Orthopedics',
        urgency: 'Urgent',
        reasoning: 'Musculoskeletal symptoms detected — orthopedic evaluation recommended.',
    },
    {
        keywords: ['fever', 'cold', 'headache', 'flu', 'fatigue', 'weakness', 'vomiting', 'diarrhea', 'stomach', 'abdominal', 'nausea', 'rash', 'allergy', 'cough', 'general'],
        department: 'General',
        urgency: 'Normal',
        reasoning: 'General symptoms — primary care evaluation recommended.',
    },
];

export interface TriageResult {
    suggestedDepartment: string;
    urgency: 'Emergency' | 'Urgent' | 'Normal';
    reasoning: string;
    confidence: number; // 0-100
}

export const triageSymptoms = (symptoms: string): TriageResult => {
    if (!symptoms || symptoms.trim().length === 0) {
        return {
            suggestedDepartment: 'General',
            urgency: 'Normal',
            reasoning: 'No symptoms provided. Routing to General.',
            confidence: 50,
        };
    }

    const lower = symptoms.toLowerCase();
    let bestMatch: TriageRule | null = null;
    let bestScore = 0;

    for (const rule of TRIAGE_RULES) {
        let score = 0;
        for (const kw of rule.keywords) {
            if (lower.includes(kw)) score++;
        }
        if (score > bestScore) {
            bestScore = score;
            bestMatch = rule;
        }
    }

    if (!bestMatch || bestScore === 0) {
        return {
            suggestedDepartment: 'General',
            urgency: 'Normal',
            reasoning: 'Could not determine department from symptoms — defaulting to General.',
            confidence: 40,
        };
    }

    const maxKeywords = bestMatch.keywords.length;
    const confidence = Math.min(100, Math.round((bestScore / maxKeywords) * 100) + 30);

    return {
        suggestedDepartment: bestMatch.department,
        urgency: bestMatch.urgency,
        reasoning: bestMatch.reasoning,
        confidence,
    };
};
