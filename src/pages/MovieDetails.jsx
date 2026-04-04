import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { fetchMovieCast, fetchPersonDetails, fetchMovieProviders } from "../services/tmdb";

const CastCard = ({ member, onSelect }) => {
  return (
    <div className="col-md-6 col-lg-4 mb-3">
      <div className="cast-card h-100 d-flex flex-column" style={{ transition: 'all 0.3s ease' }}>
        {member.profile_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w200${member.profile_path}`}
            alt={member.name}
            className="img-fluid rounded mb-2"
            style={{ height: "200px", objectFit: "cover" }}
          />
        ) : (
          <div
            className="placeholder-image rounded mb-2"
            style={{
              height: "200px",
              backgroundColor: "#ddd",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            No Image
          </div>
        )}
        <h6 className="mb-1">{member.name}</h6>
        <p className="text-muted small mb-3">as <strong>{member.character}</strong></p>
        
        <button 
          className="btn btn-sm btn-outline-info mt-auto" 
          onClick={() => onSelect(member)}
          style={{ width: '100%' }}
        >
          View Details
        </button>
      </div>
    </div>
  );
};

const MovieDetails = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [providers, setProviders] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isWatchlist, setIsWatchlist] = useState(false);
  const [selectedCastMember, setSelectedCastMember] = useState(null);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        const response = await axios.get(
          `https://api.themoviedb.org/3/movie/${id}?api_key=${
            import.meta.env.VITE_TMDB_API_KEY
          }`
        );
        setMovie(response.data);
        
        // Fetch cast information and detailed person info
        const [castData, providerData] = await Promise.all([
          fetchMovieCast(id),
          fetchMovieProviders(id)
        ]);
        
        // Setup Providers (preferring IN, then US, then anything)
        if (providerData) {
          const regionData = providerData.IN || providerData.US || Object.values(providerData)[0];
          setProviders(regionData);
        }

        const topCast = castData.slice(0, 10); // Get top 10 cast members
        
        const detailedCastPromises = topCast.map(async (member) => {
          try {
            const personDetails = await fetchPersonDetails(member.id);
            return { ...member, ...personDetails };
          } catch (err) {
            console.error(`Error fetching details for person ${member.id}:`, err);
            return member; // fall back to basic member info
          }
        });
        
        const detailedCast = await Promise.all(detailedCastPromises);
        setCast(detailedCast);
        
        // Check if movie is in favorites or watchlist
        const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
        setIsFavorite(favorites.some(fav => fav.id === parseInt(id)));
        setIsWatchlist(watchlist.some(watch => watch.id === parseInt(id)));
      } catch (error) {
        console.error("Error fetching movie details:", error);
      }
    };

    fetchMovieDetails();
  }, [id]);

  if (!movie) return <div className="loading">Loading...</div>;

  const toggleFavorite = () => {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    if (isFavorite) {
      const updated = favorites.filter(fav => fav.id !== movie.id);
      localStorage.setItem('favorites', JSON.stringify(updated));
    } else {
      favorites.push({ id: movie.id, title: movie.title, poster_path: movie.poster_path });
      localStorage.setItem('favorites', JSON.stringify(favorites));
    }
    setIsFavorite(!isFavorite);
  };

  const toggleWatchlist = () => {
    const watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
    if (isWatchlist) {
      const updated = watchlist.filter(watch => watch.id !== movie.id);
      localStorage.setItem('watchlist', JSON.stringify(updated));
    } else {
      watchlist.push({ id: movie.id, title: movie.title, poster_path: movie.poster_path });
      localStorage.setItem('watchlist', JSON.stringify(watchlist));
    }
    setIsWatchlist(!isWatchlist);
  };

  const generateStars = (rating) => {
    const fullStars = Math.floor(rating / 2);
    const halfStars = rating % 2 === 1 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStars;

    return (
      <div className="rating-stars">
        {Array.from({ length: fullStars }).map((_, index) => (
          <i key={index} className="fas fa-star"></i>
        ))}
        {halfStars === 1 && <i className="fas fa-star-half-alt"></i>}
        {Array.from({ length: emptyStars }).map((_, index) => (
          <i key={index} className="far fa-star"></i>
        ))}
      </div>
    );
  };

  return (
    <div className="movie-details container mt-5">
      <Link to="/" className="btn btn-secondary mb-4">
        Back to Movies
      </Link>
      <div className="row">
        <div className="col-md-4">
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            className="img-fluid rounded mb-4"
          />
        </div>
        <div className="col-md-8">
          <h1>{movie.title}</h1>
          <div className="rating">{generateStars(movie.vote_average)}</div>
          <p className="text-muted">Release Date: {movie.release_date}</p>
          <h5>Genres</h5>
          {movie.genres && movie.genres.length > 0 ? (
            <ul className="list-inline">
              {movie.genres.map((genre) => (
                <li key={genre.id} className="list-inline-item">
                  <span className="badge bg-primary">{genre.name}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">No genres available</p>
          )}
          <h5>Overview</h5>
          <p>{movie.overview}</p>
          
          <div className="action-buttons mt-4 mb-4">
            <button
              className={`btn ${isFavorite ? 'btn-favorite-active' : 'btn-favorite'} me-2`}
              onClick={toggleFavorite}
            >
              <i className={`fas fa-heart ${isFavorite ? 'filled' : ''}`}></i> {isFavorite ? 'Favorited' : 'Add to Favorites'}
            </button>
            <button
              className={`btn ${isWatchlist ? 'btn-watchlist-active' : 'btn-watchlist'}`}
              onClick={toggleWatchlist}
            >
              <i className={`fas fa-bookmark ${isWatchlist ? 'filled' : ''}`}></i> {isWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
            </button>
          </div>

          {providers && (providers.flatrate || providers.rent || providers.buy) && (
            <div className="watch-providers-section mt-4 mb-4 p-3 rounded" style={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}>
              <h5 className="mb-3"><i className="fas fa-play-circle me-2 text-primary"></i> Where to Watch</h5>
              
              {providers.flatrate && (
                <div className="mb-3">
                  <h6 className="text-muted small text-uppercase">Stream</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {providers.flatrate.map(provider => (
                      <div key={provider.provider_id} title={provider.provider_name} className="provider-logo-container rounded" style={{ overflow: 'hidden' }}>
                        <img 
                          src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`} 
                          alt={provider.provider_name}
                          className="provider-img"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {providers.rent && (
                <div className="mb-3">
                  <h6 className="text-muted small text-uppercase">Rent</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {providers.rent.map(provider => (
                      <div key={provider.provider_id} title={provider.provider_name} className="provider-logo-container rounded" style={{ overflow: 'hidden' }}>
                        <img 
                          src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`} 
                          alt={provider.provider_name}
                          className="provider-img"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {providers.buy && (
                <div>
                  <h6 className="text-muted small text-uppercase">Buy</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {providers.buy.map(provider => (
                      <div key={provider.provider_id} title={provider.provider_name} className="provider-logo-container rounded" style={{ overflow: 'hidden' }}>
                        <img 
                          src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`} 
                          alt={provider.provider_name}
                          className="provider-img"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <h5 className="mt-4">Cast</h5>
          {cast && cast.length > 0 ? (
            <div className="cast-section">
              <div className="row align-items-start">
                {cast.map((member) => (
                  <CastCard 
                    key={member.id} 
                    member={member} 
                    onSelect={setSelectedCastMember}
                  />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-muted">No cast information available</p>
          )}
        </div>
      </div>

      {/* Cast Detail Modal Overlay */}
      {selectedCastMember && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1050 }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content text-light" style={{ backgroundColor: '#141414', border: '1px solid #333', borderRadius: '12px' }}>
              <div className="modal-header border-bottom-0 pb-0">
                <h4 className="modal-title fw-bold">{selectedCastMember.name}</h4>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setSelectedCastMember(null)}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body p-4">
                <div className="row">
                  <div className="col-md-4 mb-4 mb-md-0 d-flex flex-column align-items-center">
                    {selectedCastMember.profile_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${selectedCastMember.profile_path}`}
                        alt={selectedCastMember.name}
                        className="img-fluid rounded shadow-sm"
                        style={{ maxHeight: '350px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div className="rounded d-flex justify-content-center align-items-center bg-secondary w-100" style={{ height: '350px' }}>
                        No Image
                      </div>
                    )}
                    <div className="mt-4 text-center w-100">
                      <p className="text-warning fs-5 fw-bold mb-2">
                        <i className="fas fa-fire me-1"></i> {selectedCastMember.popularity?.toFixed(1) || 'N/A'} Trend Score
                      </p>
                      <span className="badge bg-secondary p-2 px-3 w-100" style={{ fontSize: '0.9rem' }}>
                        <i className="fas fa-briefcase me-1"></i> {selectedCastMember.known_for_department}
                      </span>
                    </div>
                  </div>
                  
                  <div className="col-md-8">
                    <h5 className="text-info border-bottom border-dark pb-2 mb-3">Role Info</h5>
                    <p className="fs-5 mb-4">Plays <strong>{selectedCastMember.character}</strong></p>
                    
                    {selectedCastMember.birthday && (
                      <>
                        <h5 className="text-info border-bottom border-dark pb-2 mb-3">Background</h5>
                        <p className="mb-4 text-light opacity-75">
                          <i className="fas fa-birthday-cake me-2 text-primary"></i> 
                          {selectedCastMember.birthday} 
                          {selectedCastMember.deathday && ` - ${selectedCastMember.deathday}`}
                          <br/>
                          <i className="fas fa-map-marker-alt me-2 mt-2 text-danger"></i> 
                          {selectedCastMember.place_of_birth || 'Unknown Origin'}
                        </p>
                      </>
                    )}
                    
                    <h5 className="text-info border-bottom border-dark pb-2 mb-3">Biography</h5>
                    <div style={{ maxHeight: '250px', overflowY: 'auto', paddingRight: '10px' }} className="biography-scroll">
                      {selectedCastMember.biography ? (
                        <p className="text-light opacity-75" style={{ lineHeight: '1.7', fontSize: '0.95rem', whiteSpace: 'pre-line' }}>
                          {selectedCastMember.biography}
                        </p>
                      ) : (
                        <p className="text-muted fst-italic">No biography details are currently available for this cast member.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDetails;
