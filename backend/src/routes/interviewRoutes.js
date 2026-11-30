const express = require('express')
const { UserMiddleware } = require('../middleware/authProtected')
const { generateInterviewReportController } = require('../controller/interviewReport')
const  upload  = require ('../middleware/fileMiddleware')

const interviewRouter = express.Router()

interviewRouter.post('/',UserMiddleware,upload.single("resume"),generateInterviewReportController)






module.exports = interviewRouter