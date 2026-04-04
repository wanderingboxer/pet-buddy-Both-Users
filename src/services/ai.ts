import { Pet, HealthRecord, Reminder } from '../types';

interface AIReportResponse {
    summary: string;
    riskFlags: string[];
    recommendedActions: string[];
}

// Mock AI Service - Replace with real server-side calls later
export const aiService = {

    generateHealthReport: async (pet: Pet, record: HealthRecord): Promise<AIReportResponse> => {
        // TODO: Call backend API endpoint /api/ai/report
        console.log('Generating AI report for:', pet.name, record.title);

        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing

        return {
            summary: `Based on the uploaded ${record.type}, ${pet.name} appears to be in generally good health. The key metrics are within normal ranges, though there is a slight elevation in markers associated with dehydration options.`,
            riskFlags: ['Mild Dehydration Indications', 'Follow-up Recommended'],
            recommendedActions: [
                'Increase water intake',
                'Switch to wet food for 2 weeks',
                'Monitor energy levels'
            ]
        };
    },

    chatWithPetContext: async (pet: Pet, query: string, contextRecords: HealthRecord[]): Promise<string> => {
        // TODO: Call backend API endpoint /api/ai/chat
        console.log('Chatting about:', pet.name, query);

        await new Promise(resolve => setTimeout(resolve, 1500));

        return `I can help with that! Based on ${pet.name}'s recent history (including the vaccination from last month), it would be best to consult Dr. Aayush if you notice any lethargy. For now, keep an eye on their appetite.`;
    },

    summarizeMedicalHistory: async (pet: Pet, records: HealthRecord[]): Promise<string> => {
        // TODO: Call backend API endpoint /api/ai/summary
        if (records.length === 0) return "No records available for summary.";

        await new Promise(resolve => setTimeout(resolve, 1500));
        return `${pet.name} has had ${records.length} visits in the last year. Main issues have been seasonal allergies. Vaccinations are up to date.`;
    }
};
