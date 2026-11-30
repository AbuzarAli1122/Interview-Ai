const { PDFParse } = require("pdf-parse");
const generateInterviewReport = require("../services/aiService");
const interviewReportModel = require("../models/interviewReportModel");

async function extractResumeText(buffer) {
    const parser = new PDFParse({ data: buffer });
    try {
        const result = await parser.getText();
        return result.text;
    } finally {
        await parser.destroy();
    }
}

async function generateInterviewReportController(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Resume PDF file is required"
            });
        }

        const resumeContent = await extractResumeText(req.file.buffer);
        const { selfDescription, jobDescription } = req.body;

        const interViewReportByAi = await generateInterviewReport({
            resume: resumeContent,
            selfDescription,
            jobDescription
        });

        const interViewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeContent,
            selfDescription,
            jobDescription,
            ...interViewReportByAi
        });

        return res.status(201).json({
            message: "Interview Report Generated Successfully",
            interViewReport
        });
    } catch (err) {
        console.error("generateInterviewReportController error:", err);
        return res.status(500).json({
            success: false,
            message: "Issue Creating Report...",
            error: process.env.NODE_ENV === "development" ? err.message : undefined
        });
    }
}

module.exports = { generateInterviewReportController };