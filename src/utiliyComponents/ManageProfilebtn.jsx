import { motion, AnimatePresence } from "framer-motion";
import { FaUser, FaEdit, FaLock, FaSignOutAlt } from "react-icons/fa";

const AccountMenu = ({ isOpen, onClose, onNavigate, user, onLogout }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {/* Overlay */}
      <motion.div
        className="fixed inset-0 bg-black/30 flex justify-end items-start pt-20 pr-8 z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        {/* Floating Panel */}
        <motion.div
          className="bg-white rounded-2xl shadow-2xl w-[340px] overflow-hidden border border-gray-200"
          initial={{ y: -10, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -10, opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Profile Section */}
          <div className="flex flex-col items-center text-center p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white relative">
            <div className="w-16 h-16 rounded-full bg-white text-blue-700 flex items-center justify-center text-3xl font-bold shadow-md">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <h2 className="mt-3 text-lg font-semibold">{user?.name || "User"}</h2>
            <p className="text-sm opacity-80">{user?.email}</p>
          </div>

          {/* Actions */}
          <div className="p-4 bg-gray-50 flex flex-col gap-2">
            <MenuButton
              icon={<FaUser className="text-blue-500" />}
              label="Your Profile"
              onClick={() => onNavigate("/profile")}
            />
            <MenuButton
              icon={<FaLock className="text-green-600" />}
              label="Change Password"
              onClick={() => onNavigate("/change-password")}
            />
          </div>

          {/* Logout Section */}
          <div className="px-4 py-3 border-t bg-white">
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-2 w-full py-2 rounded-lg text-red-600 border border-red-200 hover:bg-red-50 transition-all duration-200 font-medium"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Small reusable button component
const MenuButton = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-3 w-full px-3 py-2 rounded-lg bg-white hover:bg-blue-50 hover:shadow-sm transition-all duration-200 text-gray-700 font-medium"
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default AccountMenu;