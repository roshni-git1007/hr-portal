import { createContext, useContext, useEffect, useState } from "react";
import axios from "../axios/axios";

const NotificationContext = createContext();

export const NotificationProvider = ({ user, children }) => {
	const [counts, setCounts] = useState({
		announcements: 0,
		leaves: 0,
		clockins: 0,
	});

	useEffect(() => {
		if (!user?.id || !user?.role) return;
		const fetchCounts = async () => {
			try {
				const [annRes, leaveRes, clockRes] = await Promise.all([
					axios.get("/announcements"),
					axios.get("/leaves"),
					axios.get("/clockins"),
				]);
				// Announcements (for employees)
				const unreadAnnouncements =
					user.role === "Employee"
						? annRes.data.filter((a) => !a.readBy?.includes(user.id)).length
						: 0;
				// Clock-ins (for HR only)
				let unreadClockins = 0;
				if (user.role === "HR") {
					unreadClockins = clockRes.data.filter((c) => {
						const flag = c.viewedByHR;
						return (flag === false || flag === "false" ||flag === null ||flag === undefined
						);
					}).length;
				}

				// Leaves (for HR & Employees)
				let unreadLeaves = 0;
				if (user.role === "HR") {
					// pending leave requests not yet read by HR
					unreadLeaves = leaveRes.data.filter(
						(l) => l.status === "Pending" && !l.readBy?.includes("HR")
					).length;
				} else if (user.role === "Employee") {
					// approved/rejected leaves not yet read by employee
					unreadLeaves = leaveRes.data.filter(
						(l) =>
							l.employeeId === user.id &&
							l.status !== "Pending" &&
							!l.readBy?.includes(user.id)
					).length;
				}
				
				setCounts({
					announcements: unreadAnnouncements,
					leaves: unreadLeaves,
					clockins: unreadClockins,
				});
				
			} catch (err) {
				console.error("Error fetching notification counts:", err);
			}
		};

		// 🔁 Fetch immediately and then every 10 seconds
		 fetchCounts();
		// const interval = setInterval(fetchCounts, 10000);

		// return () => clearInterval(interval);
	}, [user]);

	return (
		<NotificationContext.Provider value={{ counts, setCounts }}>
			{children}
		</NotificationContext.Provider>
	);
};

export const useNotifications = () => useContext(NotificationContext);
