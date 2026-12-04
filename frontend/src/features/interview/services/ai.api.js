
import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../auth/services/axiosInstance.js";


// Generate Interview Report
export const generateInterviewReport = createAsyncThunk(
  "interview/generateReport",
  async (formData, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.post(  
            "/interview/",
            formData,
           
        );
        return response.data;
    } catch (error) {
       return rejectWithValue(
    error.response?.data || { message: error.message }
);
    }
})

// Get All Interview Reports

export const getAllInterviewReports = createAsyncThunk(
    "interview/getAllReports",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.get("/interview/report");
            return response.data;
        } catch (error) {
           return rejectWithValue(
    error.response?.data || { message: error.message }
);
        }
    }
)

// Get Interview Report By ID
export const getInterviewReportById = createAsyncThunk(
    "interview/getReportById",
    async (interviewId, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.get(`/interview/report/${interviewId}`);
            return response.data;
        } catch (error) {
          return rejectWithValue(
    error.response?.data || { message: error.message }
);
        }
    }
)

// Download Resume PDF
export const downloadResumePdf = createAsyncThunk(
    "interview/downloadResumePdf",
    async (interviewId, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.post(`/interview/resume/pdf/${interviewId}`,null, {
                responseType: 'blob', // Important for handling binary data
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || { message: error.message }
            );
        }
    }
)