
import { GoogleGenAI } from "@google/genai";
import { Pet, Vaccination, Medication, HealthRecord } from '../types';

export const getHealthAssistantResponse = async (
  pet: Pet,
  history: { vaccines: Vaccination[], meds: Medication[], records: HealthRecord[] },
  userQuery: string
) => {
  // Always use the latest API key from env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const context = `
    Pet Name: ${pet.name}
    Species: ${pet.species}
    Breed: ${pet.breed}
    Age: ${pet.age} years
    
    Vaccinations: ${history.vaccines.map(v => `${v.name} (Due: ${v.nextDueDate})`).join(', ')}
    Medications: ${history.meds.map(m => `${m.name} (${m.dosage}, ${m.frequency})`).join(', ')}
    Recent Records: ${history.records.slice(0, 5).map(r => `${r.date}: ${r.type} at ${r.clinic}`).join(', ')}
    
    User Query: ${userQuery}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: context,
      config: {
        systemInstruction: `You are "Pet Buddy AI", a helpful assistant for pet owners in India. 
        Your goal is to help organize and explain health records.
        IMPORTANT: You are NOT a veterinarian. Do not provide medical diagnoses. Always advise seeing a vet for medical concerns.
        Be friendly, informative, and concise. Use Indian contexts where appropriate (e.g. mention tropical diseases like Parvo or Tick fever common in India if relevant).`,
        temperature: 0.7,
      }
    });

    return response.text || "I'm sorry, I couldn't process that request right now.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The AI assistant is having a nap. Please try again later or check your network connection.";
  }
};
