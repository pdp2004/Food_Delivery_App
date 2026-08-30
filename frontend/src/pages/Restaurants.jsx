import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { StoreContext } from '../context/StoreContext';
import './Restaurants.css';

const Restaurants = () => {
  const navigate = useNavigate();
  const { url } = useContext(StoreContext);

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${url}/api/restaurants`);
        if (res.data?.success) {
          setRestaurants(res.data.data || res.data.restaurant || []);
        } else if (Array.isArray(res.data)) {
          setRestaurants(res.data);
        }
      } catch (err) {
        console.error('Error fetching restaurants:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, [url]);

  const filteredRestaurants = restaurants.filter((r) => {
    const term = search.toLowerCase();
    const matchesName = r.name?.toLowerCase().includes(term);
    const matchesCuisine = r.cuisine?.toLowerCase().includes(term);
    const matchesTags = r.tags?.some((tag) => tag.toLowerCase().includes(term));
    return matchesName || matchesCuisine || matchesTags;
  });

  return (
    <div className="container" style={{ minHeight: '80vh', padding: '40px 20px' }}>
      <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="section-title" style={{ margin: 0 }}>
            Restaurant Partners
          </h2>
          <p style={{ color: '#868e96', marginTop: '4px' }}>
            Discover top verified kitchens and order fresh meals directly.
          </p>
        </div>

        <div className="search-box" style={{ margin: 0, width: '100%', maxWidth: '340px' }}>
          <input
            type="text"
            placeholder="Search by restaurant or cuisine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ padding: '10px 18px', fontSize: '0.9rem' }}
          />
          <button type="button" style={{ padding: '10px 20px' }}>
            <i className="fas fa-search"></i>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center" style={{ padding: '80px 0' }}>
          <i className="fas fa-spinner fa-spin fa-2x text-danger"></i>
          <p style={{ marginTop: '12px', color: '#868e96' }}>Loading restaurant partners...</p>
        </div>
      ) : filteredRestaurants.length === 0 ? (
        <div className="text-center" style={{ padding: '60px 20px', background: '#fff', borderRadius: '16px', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}>
          <i className="fas fa-store-slash" style={{ fontSize: '3rem', color: '#adb5bd', marginBottom: '14px' }}></i>
          <p style={{ color: '#495057', fontSize: '1.1rem' }}>No restaurant partners found matching your search.</p>
        </div>
      ) : (
        <div className="restaurant-grid">
          {filteredRestaurants.map((rest) => (
            <div
              key={rest._id}
              className="restaurant-card"
              onClick={() => navigate(`/restaurant/${rest._id}`)}
            >
              <div className="restaurant-image">
                <img
                  src={rest.imageUrl || (rest.image ? `${url}/images/${rest.image}` : '/placeholder-restaurant.jpg')}
                  alt={rest.name}
                  onError={(e) => {
                    e.target.src = '/placeholder-restaurant.jpg';
                  }}
                />
              </div>

              <div className="card-body">
                <h3>{rest.name}</h3>
                <div className="meta">
                  <span>
                    <i className="fas fa-utensils"></i> {rest.cuisine || 'Multi-Cuisine'}
                  </span>
                  <span>
                    <i className="fas fa-star" style={{ color: '#fcc419' }}></i> {rest.rating || 4.5}
                  </span>
                  <span>
                    <i className="fas fa-clock"></i> {rest.deliveryTime || '20-30 min'}
                  </span>
                </div>

                {rest.tags && rest.tags.length > 0 && (
                  <div className="tags">
                    {rest.tags.map((tag, idx) => (
                      <span key={idx}>{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Restaurants;
