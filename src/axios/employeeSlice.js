import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "./axios"; // use custom instance

// Fetch all employees
export const fetchEmployees = createAsyncThunk("employees/fetchAll", async () => {
  const res = await api.get("/employees");
  return res.data;
});

// Add new employee
export const addEmployee = createAsyncThunk("employees/add", async (newEmployee) => {
  const res = await api.post("/employees", newEmployee);
  return res.data;
});

// Update employee
export const updateEmployee = createAsyncThunk("employees/update", async (updatedEmployee) => {
  const res = await api.put(`/employees/${updatedEmployee.id}`, updatedEmployee);
  return res.data;
});

// Delete employee
export const deleteEmployee = createAsyncThunk("employees/delete", async (id) => {
  await api.delete(`/employees/${id}`);
  return id;
});

const employeeSlice = createSlice({
  name: "employees",
  initialState: {
    list: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addEmployee.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        const index = state.list.findIndex((emp) => emp.id === action.payload.id);
        if (index !== -1) state.list[index] = action.payload;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.list = state.list.filter((emp) => emp.id !== action.payload);
      });
  },
});

export default employeeSlice.reducer;
