const express = require('express')
const { UserMiddleware } = require('../middleware/authProtected')
const { generateInterviewReportController ,getInterViewReportById,getAllReports, generateResumePdfController } = require('../controller/interviewReport')
const  upload  = require ('../middleware/fileMiddleware')

const interviewRouter = express.Router()

interviewRouter.post('/',UserMiddleware,upload.single("resume"),generateInterviewReportController)
interviewRouter.get('/report/:interviewId',UserMiddleware,getInterViewReportById)

interviewRouter.get("/report",UserMiddleware,getAllReports)

interviewRouter.post("/resume/pdf/:interviewId",UserMiddleware,generateResumePdfController)




module.exports = interviewRouter