import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [activeTab, setActiveTab] = useState("info");

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) {
      navigate("/");
      return;
    }
    setUser(storedUser);

    const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
    const storedWatchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
    setFavorites(storedFavorites);
    setWatchlist(storedWatchlist);

    // Read tab from URL parameter
    const tab = searchParams.get("tab");
    if (tab === "favorites" || tab === "watchlist" || tab === "info") {
      setActiveTab(tab);
    }
  }, [navigate, searchParams]);

  // Generate avatar colors based on username
  const getAvatarColor = (username) => {
    const colors = [
      "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8",
      "#F7DC6F", "#BB8FCE", "#85C1E2", "#F8B88B", "#A9CCE3"
    ];
    const charCode = username.charCodeAt(0);
    return colors[charCode % colors.length];
  };

  // Get first letter of username
  const getFirstLetter = (username) => {
    return username ? username.charAt(0).toUpperCase() : "U";
  };

  if (!user) {
    return <div className="loading">Loading...</div>;
  }

  const allUsers = JSON.parse(localStorage.getItem("allUsers")) || [];
  const userData = allUsers.find((u) => u.id === user.id);

  const joinedDate = userData?.createdAt
    ? new Date(userData.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "N/A";

  const avatarColor = getAvatarColor(user.username);
  const firstLetter = getFirstLetter(user.username);

  return (
    <div className="profile-container container mt-5 mb-5">
      <Link to="/" className="btn btn-secondary mb-4">
        <i className="fas fa-arrow-left"></i> Back to Home
      </Link>

      {/* Profile Header Banner */}
      <div className="profile-banner">
        <div className="banner-background"></div>
        <div className="banner-content">
          <div className="profile-avatar-large">
            <div 
              className="profile-avatar-circle-large" 
              style={{ backgroundColor: avatarColor }}
            >
              <span className="avatar-letter-large">{firstLetter}</span>
            </div>
          </div>
          <div className="profile-name-section">
            <h1 className="profile-username">{user.username}</h1>
            <p className="profile-member-status">Member</p>
          </div>
        </div>
      </div>

      {/* Profile Details */}
      <div className="profile-details">
        <div className="detail-item">
          <i className="fas fa-envelope"></i>
          <div>
            <label>Email</label>
            <p>{user.email}</p>
          </div>
        </div>
        <div className="detail-item">
          <i className="fas fa-calendar-alt"></i>
          <div>
            <label>Joined</label>
            <p>{joinedDate}</p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="profile-stats">
        <div className="stat-card">
          <div className="stat-icon favorites-icon">
            <i className="fas fa-heart"></i>
          </div>
          <div className="stat-content">
            <h3>{favorites.length}</h3>
            <p>Favorite Movies</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon watchlist-icon">
            <i className="fas fa-bookmark"></i>
          </div>
          <div className="stat-content">
            <h3>{watchlist.length}</h3>
            <p>Watchlist Items</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button
          className={`tab-button ${activeTab === "info" ? "active" : ""}`}
          onClick={() => setActiveTab("info")}
        >
          <i className="fas fa-user"></i> Account Info
        </button>
        <button
          className={`tab-button ${activeTab === "favorites" ? "active" : ""}`}
          onClick={() => setActiveTab("favorites")}
        >
          <i className="fas fa-heart"></i> Favorites ({favorites.length})
        </button>
        <button
          className={`tab-button ${activeTab === "watchlist" ? "active" : ""}`}
          onClick={() => setActiveTab("watchlist")}
        >
          <i className="fas fa-bookmark"></i> Watchlist ({watchlist.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === "info" && (
          <div className="info-section">
            <div className="info-group">
              <label>Username</label>
              <p>{user.username}</p>
            </div>
            <div className="info-group">
              <label>Email Address</label>
              <p>{user.email}</p>
            </div>
            <div className="info-group">
              <label>Member Since</label>
              <p>{joinedDate}</p>
            </div>
            <div className="info-group">
              <label>Account Status</label>
              <p className="status-active">
                <i className="fas fa-check-circle"></i> Active
              </p>
            </div>
          </div>
        )}

        {activeTab === "favorites" && (
          <div className="favorites-section">
            {favorites.length > 0 ? (
              <div className="favorites-grid">
                {favorites.map((movie) => (
                  <div key={movie.id} className="favorite-item">
                    {movie.poster_path && (
                      <img
                        src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                        alt={movie.title}
                        className="favorite-poster"
                      />
                    )}
                    <h5>{movie.title}</h5>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="fas fa-heart"></i>
                <h3>No Favorites Yet</h3>
                <p>Start adding your favorite movies to see them here!</p>
                <Link to="/" className="btn btn-primary">
                  Explore Movies
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === "watchlist" && (
          <div className="watchlist-section">
            {watchlist.length > 0 ? (
              <div className="watchlist-grid">
                {watchlist.map((movie) => (
                  <div key={movie.id} className="watchlist-item">
                    {movie.poster_path && (
                      <img
                        src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                        alt={movie.title}
                        className="watchlist-poster"
                      />
                    )}
                    <h5>{movie.title}</h5>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="fas fa-bookmark"></i>
                <h3>Watchlist is Empty</h3>
                <p>Add movies to your watchlist and organize your viewing!</p>
                <Link to="/" className="btn btn-primary">
                  Explore Movies
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
