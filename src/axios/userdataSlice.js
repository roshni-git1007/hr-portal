import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "./axios";

// ✅ Fetch logged-in user data (HR or Employee)
export const fetchUserData = createAsyncThunk(
  "userData/fetchUserData",
  async ({ role, id }) => {
    console.log(role, id);
    const response = await axios.get(`/${role}/?id=${id}`);
    return response.data[0]; // since we filter by id, only one result
  }
);  

// ✅ Update profile details
export const updateUserProfile = createAsyncThunk(
  "userData/updateUserProfile",
  async ({ role, id, updatedData }) => {
    const response = await axios.patch(`/${role}/${id}`, updatedData);
    return response.data;
  }
);

// ✅ Change password
export const changeUserPassword = createAsyncThunk(
  "userData/changeUserPassword",
  async ({ role, id, newPassword }) => {
    const response = await axios.patch(`/${role}/${id}`, { password: newPassword });
    return response.data;
  }
);

const userDataSlice = createSlice({
  name: "userData",
  initialState: {
    user: null,
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchUserData.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUserData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
      })
      .addCase(fetchUserData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })

      // Update profile
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem("user", JSON.stringify(state.user));
      })

      // Change password
      .addCase(changeUserPassword.fulfilled, (state, action) => {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem("user", JSON.stringify(state.user));
      });
  },
});

export default userDataSlice.reducer;