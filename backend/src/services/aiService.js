const { GoogleGenAI, Type } = require("@google/genai");
const { z } = require("zod");

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GEMINI_API_KEY
});

const MODELS = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];

const interviewReportSchema = z.object({
    matchScore: z.number().min(0).max(100),
    title: z.string().min(1),
    technicalQuestions: z.array(z.object({
        question: z.string().min(5),
        intention: z.string().min(5),
        answer: z.string().min(5)
    })).min(3),
    behavioralQuestions: z.array(z.object({
        question: z.string().min(5),
        intention: z.string().min(5),
        answer: z.string().min(5)
    })).min(2),
    skillGaps: z.array(z.object({
        skill: z.string().min(2),
        severity: z.enum(["low", "medium", "high"])
    })).min(1),
    preparationPlans: z.array(z.object({
        day: z.number().min(1),
        focus: z.string().min(3),
        tasks: z.array(z.string().min(3)).min(1)
    })).min(3)
});

const geminiResponseSchema = {
    type: Type.OBJECT,
    properties: {
        matchScore: {
            type: Type.NUMBER,
            description: "Candidate match score from 0 to 100 based on resume vs job description"
        },
        title: {
            type: Type.STRING,
            description: "Exact job title from the job description"
        },
        technicalQuestions: {
            type: Type.ARRAY,
            description: "5 realistic technical interview questions tailored to the candidate's resume and job description",
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING, description: "Detailed technical interview question" },
                    intention: { type: Type.STRING, description: "Why the interviewer asks this question" },
                    answer: { type: Type.STRING, description: "Strong, specific sample answer with key points to cover" }
                },
                required: ["question", "intention", "answer"]
            }
        },
        behavioralQuestions: {
            type: Type.ARRAY,
            description: "3 realistic behavioral interview questions tailored to the candidate's experience",
            items: {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING, description: "Behavioral interview question" },
                    intention: { type: Type.STRING, description: "What soft skill or trait the interviewer is evaluating" },
                    answer: { type: Type.STRING, description: "STAR-method guidance and sample talking points" }
                },
                required: ["question", "intention", "answer"]
            }
        },
        skillGaps: {
            type: Type.ARRAY,
            description: "Skills required or helpful for the role where the candidate needs improvement",
            items: {
                type: Type.OBJECT,
                properties: {
                    skill: { type: Type.STRING, description: "Specific skill or technology gap" },
                    severity: {
                        type: Type.STRING,
                        enum: ["low", "medium", "high"],
                        description: "Impact level of the missing skill"
                    }
                },
                required: ["skill", "severity"]
            }
        },
        preparationPlans: {
            type: Type.ARRAY,
            description: "A 5-day structured interview preparation roadmap",
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.INTEGER, description: "Day number starting from 1" },
                    focus: { type: Type.STRING, description: "Main topic or theme for that day" },
                    tasks: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "Actionable study and practice tasks for that day"
                    }
                },
                required: ["day", "focus", "tasks"]
            }
        }
    },
    required: [
        "matchScore",
        "title",
        "technicalQuestions",
        "behavioralQuestions",
        "skillGaps",
        "preparationPlans"
    ]
};

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const prompt = `
You are an expert senior technical interviewer.
Analyze the candidate's Resume, Self Description, and the Job Description below, and generate a detailed, personalized interview preparation report.

Resume:
${resume || "Not provided"}

Self Description:
${selfDescription || "Not provided"}

Job Description:
${jobDescription || "Not provided"}

Requirements:
- Base questions directly on the candidate's actual projects/skills (e.g., React, Next.js, Node.js, Express, MongoDB, JWT, Socket.IO, Gemini API) and the job requirements.
- Provide 5 technicalQuestions, 3 behavioralQuestions, 2-4 realistic skillGaps, and a 5-day preparationPlans schedule.
- Write detailed, helpful answers and actionable daily tasks—never placeholders.
`;

    let lastError = null;

    for (const model of MODELS) {
        try {
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: geminiResponseSchema
                }
            });

            const rawResponse = response.text;
            if (!rawResponse) {
                throw new Error(`Empty response from ${model}`);
            }

            const parsedResponse = JSON.parse(rawResponse);
            return interviewReportSchema.parse(parsedResponse);
        } catch (error) {
            lastError = error;
            console.warn(`Model ${model} failed:`, error.name || error.status || error.message);

            const isRetryable =
                error.name === "ZodError" ||
                error instanceof SyntaxError ||
                [503, 429, 404, 500].includes(error.status);

            if (isRetryable) {
                continue;
            }
            throw error;
        }
    }

    throw lastError || new Error("All Gemini models failed to generate a report");
}

module.exports = generateInterviewReport;