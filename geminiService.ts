
import { GoogleGenAI, Type } from '@google/genai';
import { type DashboardData, type Disease, type TreatmentPlan, type UserDetails } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const diseasePredictionSchema = {
    type: Type.OBJECT,
    properties: {
        diseases: {
            type: Type.ARRAY,
            description: "An array of the top 3 most likely diseases.",
            items: {
                type: Type.OBJECT,
                properties: {
                    name: {
                        type: Type.STRING,
                        description: "The name of the disease."
                    },
                    probability: {
                        type: Type.NUMBER,
                        description: "The probability of this disease, as a percentage (0-100)."
                    }
                },
                required: ["name", "probability"]
            }
        }
    },
    required: ["diseases"]
};

const treatmentPlanSchema = {
    type: Type.OBJECT,
    properties: {
        disease: {
            type: Type.STRING,
            description: "The name of the diagnosed disease."
        },
        duration_days: {
            type: Type.NUMBER,
            description: "The total duration of the plan in days."
        },
        severity: {
            type: Type.STRING,
            description: "The assessed severity of the disease. Can be 'Mild', 'Moderate', or 'Severe'."
        },
        consultancy: {
            type: Type.STRING,
            description: "Clear advice on whether to consult a doctor. E.g., 'Monitor at home', 'Consult a doctor within 2-3 days', 'Seek immediate medical attention'."
        },
        plan: {
            type: Type.ARRAY,
            description: "A day-by-day treatment plan.",
            items: {
                type: Type.OBJECT,
                properties: {
                    day: {
                        type: Type.NUMBER,
                        description: "The day number of the plan."
                    },
                    medicine: {
                        type: Type.STRING,
                        description: "Recommended medicine for the day."
                    },
                    diet: {
                        type: Type.STRING,
                        description: "Dietary recommendations for the day."
                    },
                    hydration: {
                        type: Type.STRING,
                        description: "Hydration advice for the day."
                    },
                    rest: {
                        type: Type.STRING,
                        description: "Rest recommendations for the day."
                    }
                },
                required: ["day", "medicine", "diet", "hydration", "rest"]
            }
        }
    },
    required: ["disease", "duration_days", "plan", "severity", "consultancy"]
};

export const predictDiseases = async (symptoms: string, userDetails: UserDetails): Promise<Disease[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `You are an expert medical diagnostic AI. Based on the following symptoms: "${symptoms}" for a patient with these details: Age - ${userDetails.age}, Weight - ${userDetails.weight}, Blood Pressure - ${userDetails.bloodPressure}. Predict the top 3 most likely diseases. Provide your answer in a JSON format that strictly follows the provided schema. Do not include any markdown formatting.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: diseasePredictionSchema,
            },
        });

        const result = JSON.parse(response.text.trim());
        return result.diseases;

    } catch (error) {
        console.error("Error in predictDiseases:", error);
        throw new Error("Failed to get disease predictions from AI.");
    }
};

export const generatePlan = async (primaryDisease: string, userDetails: UserDetails): Promise<TreatmentPlan> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `You are an expert medical planning AI. For the diagnosis of "${primaryDisease}", create a detailed 5-day treatment and recovery plan for a patient with these details: Age - ${userDetails.age}, Weight - ${userDetails.weight}, Blood Pressure - ${userDetails.bloodPressure}. Personalize the plan based on these vitals. Also include an overall disease severity assessment and clear advice on doctor consultancy. Provide your answer in a JSON format that strictly follows the provided schema. Do not include any markdown formatting.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: treatmentPlanSchema,
            },
        });

        return JSON.parse(response.text.trim());

    } catch (error) {
        console.error("Error in generatePlan:", error);
        throw new Error("Failed to get treatment plan from AI.");
    }
};
