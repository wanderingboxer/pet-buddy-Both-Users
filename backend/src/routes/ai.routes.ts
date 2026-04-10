import { Router, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

function getAI() {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return null;
    return new GoogleGenAI({ apiKey: key });
}

const PET_SYSTEM_PROMPT = `You are Dr. Paws, a friendly and knowledgeable AI veterinary assistant for Pet Buddy, India's leading pet health app.
You provide helpful, accurate, and empathetic information about pet health, nutrition, behavior, and preventive care.
You always recommend consulting a real veterinarian for serious concerns.
You are familiar with breeds and conditions common in India, and Indian pet care practices.
Keep responses concise but thorough. Use simple language that pet parents can understand.
⚠️ Important: You are NOT a replacement for professional veterinary care. For emergencies, always say: "Please visit a vet immediately."`;

// POST /api/ai/chat — Gemini chat with pet context
router.post('/chat', async (req: Request, res: Response): Promise<void> => {
    try {
        const { messages, petId, query } = req.body;
        const ai = getAI();

        let petContext = '';
        if (petId) {
            const pet = await prisma.pet.findUnique({
                where: { id: petId },
                include: {
                    healthRecords: { orderBy: { date: 'desc' }, take: 5 },
                    medications: { where: { isActive: true } },
                    vaccinations: { orderBy: { dateGiven: 'desc' }, take: 3 },
                }
            });
            if (pet) {
                petContext = `\n\nPet Context:\nName: ${pet.name}\nSpecies: ${pet.species}\nBreed: ${pet.breed}\nAge: ${pet.dateOfBirth ? Math.floor((Date.now() - new Date(pet.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365)) : 'Unknown'} years\nWeight: ${pet.weight} kg\nAllergies: ${pet.knownAllergies.join(', ') || 'None'}\nConditions: ${pet.chronicConditions.join(', ') || 'None'}\nActive medications: ${pet.medications.map(m => m.name).join(', ') || 'None'}`;
            }
        }

        if (!ai) {
            // Demo response when no API key
            res.json({
                response: `I'm Dr. Paws, your AI vet assistant! 🐾 I'd be happy to help with your question about${petContext ? ' your pet' : ''}: "${query || (messages && messages[messages.length - 1]?.content) || 'your query'}"\n\nPlease configure the GEMINI_API_KEY in the backend .env file to enable real AI responses. For now, I'm in demo mode.\n\n*Always consult a licensed veterinarian for serious health concerns.*`
            });
            return;
        }

        const fullSystemPrompt = PET_SYSTEM_PROMPT + petContext;
        const userMessage = query || (messages && messages[messages.length - 1]?.content) || '';

        const result = await ai.models.generateContent({
            model: 'gemini-1.5-flash',
            contents: [
                { role: 'user', parts: [{ text: fullSystemPrompt + '\n\nUser: ' + userMessage }] }
            ],
        });

        const response = result.text || 'Sorry, I could not generate a response. Please try again.';
        res.json({ response });
    } catch (error) {
        console.error('AI chat error:', error);
        res.json({
            response: 'I\'m having trouble connecting to my knowledge base right now. Please try again in a moment, or consult your veterinarian directly. 🐾'
        });
    }
});

// POST /api/ai/analyze-record — analyze a health record file
router.post('/analyze-record', async (req: Request, res: Response): Promise<void> => {
    try {
        const { fileUrl, petId, recordType, recordTitle } = req.body;
        const ai = getAI();

        if (!ai || !fileUrl) {
            res.json({
                summary: `This is a ${recordType || 'health'} record for your pet. Please configure GEMINI_API_KEY to enable AI analysis.`,
                riskFlags: [],
                recommendedActions: ['Schedule a follow-up with your vet', 'Keep this record updated in Pet Buddy']
            });
            return;
        }

        let petName = 'your pet';
        if (petId) {
            const pet = await prisma.pet.findUnique({ where: { id: petId } });
            if (pet) petName = pet.name;
        }

        const prompt = `You are a veterinary AI assistant. Analyze this ${recordType || 'health'} record for ${petName} titled "${recordTitle || 'health record'}".

Please provide:
1. A clear, concise summary (2-3 sentences) that a pet parent can understand
2. Any risk flags or concerning values (if lab report)
3. 2-3 recommended actions

Respond in JSON format:
{
  "summary": "...",
  "riskFlags": ["...", "..."],
  "recommendedActions": ["...", "..."]
}

If you cannot analyze the content, provide general guidance.`;

        const result = await ai.models.generateContent({
            model: 'gemini-1.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
        });

        const text = result.text || '{}';
        try {
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
            res.json({
                summary: parsed.summary || 'Analysis complete. Please consult your vet for detailed interpretation.',
                riskFlags: parsed.riskFlags || [],
                recommendedActions: parsed.recommendedActions || ['Consult your veterinarian for follow-up']
            });
        } catch {
            res.json({ summary: text, riskFlags: [], recommendedActions: [] });
        }
    } catch (error) {
        console.error('AI analyze error:', error);
        res.status(500).json({ error: 'Analysis failed' });
    }
});

// POST /api/ai/triage — emergency triage
router.post('/triage', async (req: Request, res: Response): Promise<void> => {
    try {
        const { symptoms, petId } = req.body;
        const ai = getAI();

        if (!ai) {
            res.json({
                severity: 'medium',
                guidance: 'Please configure GEMINI_API_KEY for real triage. For any concerning symptoms, consult your vet.',
                callVetNow: false
            });
            return;
        }

        let petInfo = '';
        if (petId) {
            const pet = await prisma.pet.findUnique({ where: { id: petId } });
            if (pet) petInfo = `Pet: ${pet.name}, ${pet.species}, ${pet.breed}, ${pet.weight}kg`;
        }

        const prompt = `Veterinary triage assessment. ${petInfo}

Symptoms reported: "${symptoms}"

Assess severity and provide guidance. Respond in JSON:
{
  "severity": "low|medium|high|emergency",
  "guidance": "brief guidance for pet parent",
  "callVetNow": true/false
}`;

        const result = await ai.models.generateContent({
            model: 'gemini-1.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
        });

        const text = result.text || '{}';
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
        res.json({
            severity: parsed.severity || 'medium',
            guidance: parsed.guidance || 'Monitor your pet closely and contact your vet if symptoms worsen.',
            callVetNow: parsed.callVetNow || false,
        });
    } catch (error) {
        res.status(500).json({ error: 'Triage failed' });
    }
});

// POST /api/ai/summarize — medical history summary for vet
router.post('/summarize', async (req: Request, res: Response): Promise<void> => {
    try {
        const { petId } = req.body;
        const ai = getAI();

        const pet = await prisma.pet.findUnique({
            where: { id: petId },
            include: {
                healthRecords: { orderBy: { date: 'desc' }, take: 10 },
                vaccinations: { orderBy: { dateGiven: 'desc' } },
                medications: true,
                consultations: { orderBy: { date: 'desc' }, take: 5 },
            }
        });

        if (!pet) {
            res.status(404).json({ error: 'Pet not found' });
            return;
        }

        if (!ai) {
            res.json({ summary: `${pet.name} is a ${pet.species} (${pet.breed}). Medical history includes ${pet.healthRecords.length} health records and ${pet.vaccinations.length} vaccinations on file.` });
            return;
        }

        const context = JSON.stringify({
            pet: { name: pet.name, species: pet.species, breed: pet.breed, weight: pet.weight },
            recentRecords: pet.healthRecords.map(r => ({ title: r.title, type: r.type, date: r.date })),
            vaccinations: pet.vaccinations.map(v => ({ name: v.vaccineName, date: v.dateGiven })),
            medications: pet.medications.map(m => ({ name: m.name, dosage: m.dosage, active: m.isActive })),
        });

        const result = await ai.models.generateContent({
            model: 'gemini-1.5-flash',
            contents: [{ role: 'user', parts: [{ text: `Summarize this pet's medical history for a vet in 2-3 sentences: ${context}` }] }],
        });

        res.json({ summary: result.text || 'Medical history on file in Pet Buddy.' });
    } catch (error) {
        res.status(500).json({ error: 'Summary failed' });
    }
});

export default router;
