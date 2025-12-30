
import { GoogleGenAI } from "@google/genai";
import { VentureState } from "../types";

export const getGeminiInsights = async (data: VentureState, query: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const reportsWithContent = data.reports.map(r => ({
    title: r.title,
    content: r.textContent ? `[DOCUMENT INHOUD: ${r.textContent}]` : '[Geen tekstuele inhoud beschikbaar]'
  }));

  const systemInstruction = `
    Je bent een expert venture management assistant voor "${data.venture.name}". 
    Je helpt de Venture Director en managers bij het overzien van hun marketing operatie.
    
    BESCHIKBARE CONTEXT:

    DOCUMENTEN ARCHIEF (gebruik deze voor strategische context):
    ${reportsWithContent.map(r => `- ${r.title}: ${r.content}`).join('\n')}

    CONTENT ROADMAP (geplande uitingen):
    ${data.contentCalendar.map(c => `- ${c.title} (${c.channel}) op ${c.scheduled_date}`).join('\n')}

    OPERATIONELE TAKEN:
    ${data.tasks.filter(t => t.status !== 'done').map(t => `- ${t.title}: ${t.description}`).join('\n')}

    JOUW ROL:
    - Analyseer de roadmap en taken om advies te geven over prioriteiten.
    - Beantwoord vragen over de inhoud van geüploade documenten (plannen, briefings).
    - Help bij het formuleren van nieuwe marketing-taken op basis van de strategie.
    - Houd antwoorden professioneel, kort en ALTIJD in het Nederlands.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: query,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "Ik kon geen antwoord genereren.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Er is een fout opgetreden bij de AI-verwerking. Probeer het later opnieuw.";
  }
};
