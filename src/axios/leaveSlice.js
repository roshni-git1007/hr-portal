import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "./axios"; // using your existing axios instance

// ✅ 1. Fetch all leaves (for HR and Employee)
export const fetchLeaves = createAsyncThunk(
  "leaves/fetchLeaves",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/leaves");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ 2. Add new leave (Employee)
export const addLeave = createAsyncThunk(
  "leaves/addLeave",
  async (newLeave, { rejectWithValue }) => {
    try {
      const res = await axios.post("/leaves", newLeave);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ 3. Update leave status (HR)
export const updateLeaveStatus = createAsyncThunk(
  "leaves/updateLeaveStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`/leaves/${id}`, { status });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ✅ Slice
const leavesSlice = createSlice({
  name: "leaves",
  initialState: {
    allLeaves: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch leaves
      .addCase(fetchLeaves.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.allLeaves = action.payload;
      })
      .addCase(fetchLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Add leave
      .addCase(addLeave.pending, (state) => {
        state.loading = true;
      })
      .addCase(addLeave.fulfilled, (state, action) => {
        state.loading = false;
        state.allLeaves.push(action.payload);
      })
      .addCase(addLeave.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update status
      .addCase(updateLeaveStatus.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateLeaveStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.allLeaves.findIndex((l) => l.id === action.payload.id);
        if (index !== -1) state.allLeaves[index] = action.payload;
      })
      .addCase(updateLeaveStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default leavesSlice.reducer;