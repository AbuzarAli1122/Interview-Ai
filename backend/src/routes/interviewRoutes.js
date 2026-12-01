const express = require('express')
const { UserMiddleware } = require('../middleware/authProtected')
const { generateInterviewReportController ,getInterViewReportById,getAllReports } = require('../controller/interviewReport')
const  upload  = require ('../middleware/fileMiddleware')

const interviewRouter = express.Router()

interviewRouter.post('/',UserMiddleware,upload.single("resume"),generateInterviewReportController)
interviewRouter.get('/report/:interviewId',UserMiddleware,getInterViewReportById)

interviewRouter.get("/report",UserMiddleware,getAllReports)




module.exports = interviewRouter