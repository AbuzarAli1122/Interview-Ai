import { createSlice } from "@reduxjs/toolkit";

import {
    generateInterviewReport,
    getAllInterviewReports,
    getInterviewReportById
} from './ai.api.js'

const initialState = {
    report: null,
    allInterviewReports: [],
    isLoading: false,
    error: null,
    message: null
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
    }
})

export const { clearError, clearMessage } = aiSlice.actions;
export default aiSlice.reducer;
