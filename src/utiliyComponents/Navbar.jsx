import React, { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import AccountMenu from "./ManageProfilebtn";
import { setUser } from "../axios/authSlice";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const handleLogout = () => {
    localStorage.removeItem("user");
    dispatch(setUser(null));
    setIsMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="bg-blue-600 text-white flex items-center justify-between px-6 py-4 shadow-lg relative">
      {/* Portal Name */}
      <h1 className="text-2xl font-semibold tracking-wide">
       HR Portal
      </h1>
  
      {/* Profile Button */}
      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="flex items-center gap-2 bg-blue-500 hover:bg-blue-700 px-4 py-2 rounded-lg shadow-sm transition-all duration-200"
      >
        <FaUserCircle className="text-xl" />
        <span className="font-medium">{user?.name || "Account"}</span>
      </button>

      {/* Account Menu */}
      <AccountMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onNavigate={(path) => {
          setIsMenuOpen(false);
          navigate(path);
        }}
        user={user}
        onLogout={handleLogout}
      />
    </header>
  );
};

export default Navbar;