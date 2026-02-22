import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AuthModal from "./AuthModal";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    setShowAuthModal(false);
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">
            <span className="text-warning movie-discovery-title">Movie Discovery</span>
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <Link className="nav-link active" to="/">
                  <i className="fas fa-home"></i> Home
                </Link>
              </li>
              {user ? (
                <li className="nav-item dropdown">
                  <button
                    className="nav-link btn btn-link dropdown-toggle profile-btn"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    title={user.username}
                  >
                    <i className="fas fa-user-circle"></i> {user.username}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end profile-dropdown">
                    <li>
                      <Link className="dropdown-item" to="/profile?tab=info">
                        <i className="fas fa-user"></i> Profile
                      </Link>
                    </li>
                    {user.isAdmin && (
                      <li>
                        <Link className="dropdown-item" to="/admin">
                          <i className="fas fa-shield-alt"></i> Admin Dashboard
                        </Link>
                      </li>
                    )}
                    <li>
                      <Link className="dropdown-item" to="/profile?tab=favorites">
                        <i className="fas fa-heart"></i> Favorites
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/profile?tab=watchlist">
                        <i className="fas fa-bookmark"></i> Watchlist
                      </Link>
                    </li>
                    <li>
                      <hr className="dropdown-divider" />
                    </li>
                    <li>
                      <button
                        className="dropdown-item text-danger"
                        onClick={handleLogout}
                      >
                        <i className="fas fa-sign-out-alt"></i> Logout
                      </button>
                    </li>
                  </ul>
                </li>
              ) : (
                <>
                  <li className="nav-item">
                    <button
                      className="nav-link btn btn-link"
                      onClick={() => {
                        setIsLoginMode(true);
                        setShowAuthModal(true);
                      }}
                    >
                      <i className="fas fa-sign-in-alt"></i> Login
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className="nav-link btn btn-link"
                      onClick={() => {
                        setIsLoginMode(false);
                        setShowAuthModal(true);
                      }}
                    >
                      <i className="fas fa-user-plus"></i> Sign Up
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
      {showAuthModal && (
        <AuthModal
          isLoginMode={isLoginMode}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
          onSwitchMode={setIsLoginMode}
        />
      )}
    </>
  );
};

export default Navbar;
