import React from "react";

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <h2>Task Tracker</h2>

      <div className="nav-right">
        <span>Welcome, {user.name}</span>

        <button onClick={onLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
