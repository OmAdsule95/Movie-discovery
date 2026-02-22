import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import "../styles/AdminDashboard.css";

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        const rawUser = localStorage.getItem("user");
        if (rawUser) {
            setCurrentUser(JSON.parse(rawUser));
        }
        const allUsers = JSON.parse(localStorage.getItem("allUsers")) || [];
        setUsers(allUsers);
    }, []);

    if (currentUser === null) {
        return <div className="loading-state">Loading...</div>; // Give it a moment to read localStorage
    }

    if (!currentUser?.isAdmin) {
        return <Navigate to="/" replace />;
    }

    const formatDate = (dateString) => {
        if (!dateString) return "Never";
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }).format(date);
    };

    return (
        <div className="admin-dashboard container-fluid py-5">
            <div className="row justify-content-center">
                <div className="col-lg-10 col-xl-8">
                    <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
                        <div className="card-header bg-dark text-white p-4 d-flex align-items-center justify-content-between">
                            <h2 className="mb-0 fs-3 fw-bold">
                                <i className="fas fa-shield-alt text-warning me-3"></i>
                                Admin Dashboard
                            </h2>
                            <span className="badge bg-warning text-dark rounded-pill px-3 py-2 fs-6">
                                {users.length} {users.length === 1 ? 'User' : 'Users'} Registered
                            </span>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table table-hover table-striped align-middle mb-0 custom-admin-table">
                                    <thead className="table-light text-uppercase text-muted fs-7 border-bottom-0">
                                        <tr>
                                            <th className="px-4 py-3">User</th>
                                            <th className="px-4 py-3">Role</th>
                                            <th className="px-4 py-3">Joined At</th>
                                            <th className="px-4 py-3 text-end">Last Login</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.length > 0 ? (
                                            users.map((user) => (
                                                <tr key={user.id} className="border-bottom">
                                                    <td className="px-4 py-3">
                                                        <div className="d-flex align-items-center">
                                                            <div className="avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                                                {user.username.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <h6 className="mb-0 fw-bold">{user.username}</h6>
                                                                <small className="text-muted d-block">{user.email}</small>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {user.isAdmin ? (
                                                            <span className="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill px-3 py-1">Admin</span>
                                                        ) : (
                                                            <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle rounded-pill px-3 py-1">User</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-muted">
                                                        <i className="far fa-calendar-alt me-2"></i>
                                                        {formatDate(user.createdAt)}
                                                    </td>
                                                    <td className="px-4 py-3 text-end fw-semibold text-primary">
                                                        <i className="far fa-clock me-2"></i>
                                                        {formatDate(user.lastLogin)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="text-center py-5 text-muted">
                                                    <i className="fas fa-users-slash fs-1 mb-3 text-light"></i>
                                                    <p className="mb-0 fs-5">No registered users found.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
