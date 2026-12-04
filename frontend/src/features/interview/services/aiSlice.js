import { createSlice } from "@reduxjs/toolkit";

import {
    generateInterviewReport,
    getAllInterviewReports,
    getInterviewReportById,
    downloadResumePdf
} from './ai.api.js'

const initialState = {
    report: null,
    allInterviewReports: [],
    isLoading: false,
    isDownloadingResume: false,
    downloadError: null,
    error: null,
    // message: null
}


const aiSlice = createSlice({
    name:"interview",
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearMessage: (state) => {
            state.message = null;
        }
    },
    extraReducers: (builder) => {
        // Generate Interview Report
        builder
            .addCase(generateInterviewReport.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(generateInterviewReport.fulfilled, (state, action) => {
                state.isLoading = false;
                state.report = action.payload.interviewReport;
                state.message = action.payload.message;
            })
            .addCase(generateInterviewReport.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

        // Get All Interview Reports
        builder
            .addCase(getAllInterviewReports.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getAllInterviewReports.fulfilled, (state, action) => {
                state.isLoading = false;
                state.allInterviewReports = action.payload.interviewReport;
                state.message = action.payload.message;
            })
            .addCase(getAllInterviewReports.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

        // Get Interview Report By ID
        builder
            .addCase(getInterviewReportById.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            }
            )
            .addCase(getInterviewReportById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.report = action.payload.interviewReport;
                state.message = action.payload.message;
            })
            .addCase(getInterviewReportById.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

        // Download Resume PDF
        builder
            .addCase(downloadResumePdf.pending, (state) => {
                state.isDownloadingResume = true;
                state.downloadError = null;
            })
              .addCase(downloadResumePdf.fulfilled, (state) => {
                state.isDownloadingResume = false;
            })
            .addCase(downloadResumePdf.rejected, (state, action) => {
                state.isDownloadingResume = false;
                state.downloadError =  action.payload?.message || "Failed to download resume";
            })
    }
})

export const { clearError, clearMessage } = aiSlice.actions;
export default aiSlice.reducer;
