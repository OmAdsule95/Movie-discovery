import React, { useState } from "react";
import "../styles/AuthModal.css";

const AuthModal = ({ isLoginMode, onClose, onSuccess, onSwitchMode }) => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  const validateForm = () => {
    if (!formData.username.trim()) {
      setError("Username is required");
      return false;
    }

    if (isLoginMode) {
      if (!formData.password) {
        setError("Password is required");
        return false;
      }
    } else {
      if (!formData.email.trim()) {
        setError("Email is required");
        return false;
      }
      if (!/\S+@\S+\.\S+/.test(formData.email)) {
        setError("Email is invalid");
        return false;
      }
      if (formData.password.length < 6) {
        setError("Password must be at least 6 characters");
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    // Simulate API call with setTimeout
    setTimeout(() => {
      const allUsers = JSON.parse(localStorage.getItem("allUsers")) || [];
      const userTimestamp = new Date().toISOString();

      if (isLoginMode) {
        // Check if user exists in localStorage
        const existingUserIndex = allUsers.findIndex((u) => u.username === formData.username);

        if (existingUserIndex === -1) {
          setError("User not found");
          setLoading(false);
          return;
        }

        const existingUser = allUsers[existingUserIndex];

        if (existingUser.password !== formData.password) {
          setError("Invalid password");
          setLoading(false);
          return;
        }

        // Update lastLogin for the existing user
        allUsers[existingUserIndex] = {
          ...existingUser,
          lastLogin: userTimestamp,
        };
        localStorage.setItem("allUsers", JSON.stringify(allUsers));

        onSuccess({
          username: existingUser.username,
          email: existingUser.email,
          id: existingUser.id,
          isAdmin: existingUser.isAdmin || false,
        });
      } else {
        // Sign up
        const userExists = allUsers.some((u) => u.username === formData.username);

        if (userExists) {
          setError("Username already exists");
          setLoading(false);
          return;
        }

        const emailExists = allUsers.some((u) => u.email === formData.email);

        if (emailExists) {
          setError("Email already exists");
          setLoading(false);
          return;
        }

        // Grant the admin privileges only to a specific email
        const isUserAdmin = formData.email.toLowerCase() === "omadsule151104@gmail.com";

        const newUser = {
          id: Date.now(),
          username: formData.username,
          email: formData.email,
          password: formData.password,
          createdAt: userTimestamp,
          lastLogin: userTimestamp,
          isAdmin: isUserAdmin,
        };

        allUsers.push(newUser);
        localStorage.setItem("allUsers", JSON.stringify(allUsers));

        onSuccess({
          username: newUser.username,
          email: newUser.email,
          id: newUser.id,
          isAdmin: newUser.isAdmin,
        });
      }

      setLoading(false);
    }, 500);
  };

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <div className="auth-modal-header">
          <h2>{isLoginMode ? "Login" : "Sign Up"}</h2>
          <button className="btn-close" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              className="form-control"
              placeholder="Enter username"
              value={formData.username}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {!isLoginMode && (
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                placeholder="Enter email"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-control"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          {!isLoginMode && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                className="form-control"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-submit"
            disabled={loading}
          >
            {loading ? "Processing..." : isLoginMode ? "Login" : "Sign Up"}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLoginMode ? "Don't have an account?" : "Already have an account?"}
            <button
              type="button"
              className="btn-switch"
              onClick={() => {
                onSwitchMode(!isLoginMode);
                setFormData({
                  username: "",
                  email: "",
                  password: "",
                  confirmPassword: "",
                });
                setError("");
              }}
            >
              {isLoginMode ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
