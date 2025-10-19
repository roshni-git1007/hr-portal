import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./utiliyComponents/ProtectedRoute";
import HRDashboard from "./HRcomponents/HRDashboard";
import EmpDashboard from "./EmpComponents/EmpDashboard";
import Login from "./utiliyComponents/Login";
import Profile from "./utiliyComponents/profile";
import ChangePassword from "./utiliyComponents/Changepassword";
import HRmanageEmp from "./HRcomponents/HRmangeEmp";
import EmpAttendance from "./EmpComponents/EmpAttendance";
import EmpClockins from "./EmpComponents/EmpClockins";
import EmpLeaves from "./EmpComponents/EmpLeaves";
import HRmanageLeave from "./HRcomponents/HRmanageLeave";
import HRAnnouncements from "./HRcomponents/HRannouncements";
import { useSelector } from "react-redux";
import { NotificationProvider } from "./utiliyComponents/NotificationContext";
import EmpAnnouncement from "./EmpComponents/Empannouncement";
import EmpPayslip from "./EmpComponents/EmpPayslip";
import HRrecentActivity from "./HRcomponents/HRrecentActivity";
import HRclockins from "./HRcomponents/HRclockins";

function App() {
	const user = useSelector((state) => state.auth.user);

	return (
		<NotificationProvider user={user}>
			<Routes>
				<Route path='/' element={<Login />} />

				{/* HR Protected Routes */}
				<Route element={<ProtectedRoute />}>
					<Route path='/hr-dashboard' element={<HRDashboard />} />
					<Route path='/profile' element={<Profile />} />
					<Route path='/change-password' element={<ChangePassword />} />
					<Route path='/manage-employees' element={<HRmanageEmp />} />
					<Route path='/manage-leaves' element={<HRmanageLeave />} />
					<Route path='/manage-announcements' element={<HRAnnouncements />} />
					<Route path='/recent-activity' element={<HRrecentActivity />} />
					<Route path='/clockins' element={<HRclockins />} />
				</Route>

				{/* Employee Protected Routes */}
				<Route element={<ProtectedRoute allowedRole='Employee' />}>
					<Route path='/employee-dashboard' element={<EmpDashboard />} />
					<Route path='/ClockinClockOut' element={<EmpClockins />} />
					<Route path='/attendance' element={<EmpAttendance />} />
					<Route path='/leaves' element={<EmpLeaves />} />
					<Route path='/announcement' element={<EmpAnnouncement />} />
					<Route path='/payslip' element={<EmpPayslip />} />
				</Route>
			</Routes>
		</NotificationProvider>
	);
}

export default App;
