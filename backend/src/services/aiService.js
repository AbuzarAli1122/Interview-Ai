const { GoogleGenAI, Type } = require("@google/genai");
const { z } = require("zod");

const puppeteer = require("puppeteer");
const { zodToJsonSchema } = require("zod-to-json-schema");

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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

    for (let round = 1; round <= 2; round++) {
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

                const validatedResponse = interviewReportSchema.parse(parsedResponse);

                return validatedResponse;
            } catch (error) {
                lastError = error;
                console.warn(`Model ${model} failed:`, {
                    name: error.name,
                    message: error.message,
                    status: error.status
                });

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

        // Agar pehla round 503/429 ki wajah se fail hua to thoda wait kar ke second round try karein
        if (round < 2 && [503, 429].includes(lastError?.status)) {
            await sleep(1500);
        } else {
            break;
        }
    }

    throw lastError || new Error("All Gemini models failed to generate a report");
}


//  Generate Resume PDF from HTML content using Puppeteer

async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox'
    ]
  });

    try {
        const page = await browser.newPage();

        await page.setContent(htmlContent, {
            waitUntil: "networkidle0"
        });

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: {
                top: "20mm",
                bottom: "20mm",
                left: "15mm",
                right: "15mm"
            }
        });

        return pdfBuffer;

    } finally {
        await browser.close();
    }
}


async function generateResumePdf({resume, selfDescription, jobDescription}) {

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer").min(1)
    });
     
const prompt = `Generate resume for a candidate with the following details:
    Resume: ${resume}
    Self Description: ${selfDescription}
    Job Description: ${jobDescription}

    The response should be a JSON object with a single field "html" which contains the HTML content of the resume that can be converted to PDF using Puppeteer.

    The resume should be tailored to the given job description and highlight the candidate's strengths and relevant experience.
    The HTML should be well-formatted, structured, professional, and visually appealing.
    The content should sound natural and human-written, not AI-generated.
    Use simple professional colors and fonts.
    The resume must be ATS-friendly and easily parsable.
    Keep the resume ideally 1-2 pages long.

    RESUME HEADER DESIGN REQUIREMENTS:
    - Center the candidate's name at the top of the page.
    - Center the professional job title directly below the name.
    - Center all contact information, including location, phone, email, GitHub, LinkedIn, and Portfolio.
    - Keep contact information compact and professionally organized.
    - Use text-align: center for the header container.
    - Use flexbox with justify-content: center and flex-wrap: wrap for contact details if appropriate.
    - Add a subtle horizontal divider below the header.
    - Keep all remaining resume sections left-aligned.
    - Do not center the entire resume; only center the header.

    PROJECT SECTION SPACING AND LAYOUT REQUIREMENTS:
    - Display all projects in a compact, continuous vertical list.
    - Each project must appear immediately after the previous project.
    - Maintain a consistent vertical gap of approximately 10px to 14px between projects.
    - Do not add large empty spaces between project entries.
    - Do not use justify-content: space-between or space-around.
    - Do not assign fixed heights or min-heights to project containers.
    - Avoid unnecessary margins and padding.
    - Keep project titles, technologies, links, and bullet points grouped together.
    - Use margin-bottom: 12px for each project container.
    - Keep bullet points closely spaced with approximately 3px to 5px vertical spacing.
    - Do not force each project onto a separate page.
    - Avoid unnecessary page breaks between projects.
    - Use break-inside: avoid for individual project entries where possible.
    - Allow the project list to flow naturally across pages.

    CSS REQUIREMENTS:
    - Use normal document flow for all resume sections.
    - Use display: block for project containers.
    - Do not use fixed-height layouts.
    - Use compact margins and padding.
    - Ensure there are no unnecessary blank spaces between sections or projects.

    FINAL REQUIREMENTS:
    - Return valid JSON containing only the "html" field.
    - Include all CSS inside the HTML document.
    - Ensure the HTML is compatible with Puppeteer PDF generation.
    - Maintain consistent spacing and typography throughout the resume.
`;

        
    let lastError = null;
    
     for (const model of MODELS) {
        try {
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: zodToJsonSchema(resumePdfSchema)
                }
            });

            const jsonContent =  JSON.parse(response.text);
            const pdfBuffer = await generatePdfFromHtml(jsonContent.html);
            return pdfBuffer;

            
        } 
        catch (error) {
            lastError = error;
            console.warn(`Model ${model} failed:`, error.name || error.status || error.message);

            const isRetryable =
                error.name === "ZodError" ||
                error instanceof SyntaxError ||
                [503, 429, 404, 500].includes(error.status);

            if (isRetryable) {
                continue;
            }
           throw lastError || new Error('All Gemini models failed to generate the resume');
        }
    }

}

module.exports = {
    generateInterviewReport,
    generateResumePdf
};