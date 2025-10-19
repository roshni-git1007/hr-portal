import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../axios/authSlice";
import employeeReducer from "../axios/employeeSlice"; 
import userDataReducer from "../axios/userdataSlice";
import leavesReducer from "../axios/leaveSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employees : employeeReducer,
    userData: userDataReducer,
    leaves: leavesReducer,
  },
});