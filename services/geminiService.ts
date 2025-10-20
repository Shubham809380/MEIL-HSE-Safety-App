import { GoogleGenAI, Type } from "@google/genai";
import { AppData } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("Gemini API key is not set. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateHSEInsights = async (data: AppData): Promise<string> => {
  if (!API_KEY) {
    return "Error: Gemini API key not configured. Please contact support.";
  }

  const prompt = `
    You are an expert Health, Safety, and Environment (HSE) analyst for a large engineering and infrastructure company (MEIL).
    Based on the following JSON data of safety reports from various project sites, provide actionable insights for top leadership.
    Your analysis should be structured, insightful, and concise.

    The data provided is:
    ${JSON.stringify(data, null, 2)}

    Please perform the following:
    1.  **Executive Summary:** Provide a brief, high-level overview of the current safety landscape.
    2.  **Key Trends Identification:** Identify at least two significant positive or negative trends. For example, a rise in 'Unsafe Act' observations at a specific project, or a successful reduction in near-misses after a new training program. Use the data to back up your claims.
    3.  **Risk Hotspot Analysis:** Pinpoint which project or location appears to be a 'risk hotspot' and explain why based on the data (e.g., frequency of high-risk observations, multiple near-misses).
    4.  **Actionable Recommendations:** Suggest 2-3 specific, actionable preventive measures that top management can implement to improve safety. These should be directly related to your analysis of the trends and hotspots.

    Format your response clearly using markdown for headings and lists.
    `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "An error occurred while generating insights. Please check the console for details.";
  }
};


export const analyzeRiskLevel = async (description: string): Promise<{ suggestedRiskLevel: 'High' | 'Medium' | 'Low'; justification: string } | null> => {
  if (!API_KEY || !description.trim()) {
    return null;
  }

  const prompt = `
    As an expert HSE officer, analyze the following safety observation description.
    Based strictly on the potential for harm described, suggest a risk level ('High', 'Medium', or 'Low') and provide a brief, one-sentence justification.

    Description: "${description}"

    Your response must be a valid JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedRiskLevel: {
              type: Type.STRING,
              enum: ['High', 'Medium', 'Low'],
            },
            justification: {
              type: Type.STRING,
            },
          },
          required: ['suggestedRiskLevel', 'justification'],
        },
      },
    });

    // The response text is a JSON string, so we parse it.
    return JSON.parse(response.text);

  } catch (error) {
    console.error("Error calling Gemini API for risk analysis:", error);
    return null;
  }
};