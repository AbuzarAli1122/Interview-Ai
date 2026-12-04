const { PDFParse } = require("pdf-parse");
const {generateInterviewReport,generateResumePdf} = require("../services/aiService");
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
           success: true,
            message: "Interview Report Generated Successfully",
            interviewReport: interViewReport
        });
    } catch (err) {
        console.error("generateInterviewReportController error:", err);
        return res.status(500).json({
            success: false,
            message: "Issue Creating Report...",
        });
    }
}


async function getInterViewReportById (req,res) {
    try {
        const { interviewId } = req.params
        const interviewReport = await interviewReportModel.findOne( { _id:interviewId , user: req.user.id})
        if(!interviewReport){
            return res.status(401).json({
                success: false,
                message:"Interview Report Not found"
            })
        }

         res.status(200).json({
                success: true,
                message:"Interview Report fetch Successfully",
                interviewReport
            })
    } catch (error) {
        console.log(error.message)
         return res.status(401).json({
            success: false,
            message: "Interview Report Not found",
        });
    }
}

async function getAllReports (req,res){
    try {
        const interviewReport = await interviewReportModel.find({user:req.user.id}).sort({createdAt:-1}).select("-resume -selfDescription -jobDescription -_v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlans")
        
        res.status(200).json({
            message:"Interview Report fetch Successfully",
            interviewReport
        })

    } catch (error) {
         console.log(error.message)
         return res.status(401).json({
            success: false,
            message: "Interview Report Not found",
        });

    }
}

async function generateResumePdfController(req, res) {
    try {
        const { interviewId } = req.params;
        const interviewReport = await interviewReportModel.findById(interviewId);
        if (!interviewReport) {
            return res.status(404).json({
                success: false,
                message: "Interview Report not found"
            });
        }


        const { resume, selfDescription, jobDescription } = interviewReport;

        const pdfBuffer = await generateResumePdf({ resume, selfDescription, jobDescription });

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="resume_${interviewId}.pdf"`,
        });

        res.send(pdfBuffer);

       
    } catch (error) {
        console.error("generateResumePdfController error:", error);
        return res.status(500).json({
            success: false,
            message: "Error generating resume PDF"
        });
    }
}

module.exports = { generateInterviewReportController, getInterViewReportById, getAllReports, generateResumePdfController };