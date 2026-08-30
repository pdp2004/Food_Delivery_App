import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { StoreContext } from '../context/StoreContext';
import './RestaurantDetail.css';

const RestaurantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { food_list, cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurantDetail = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${url}/api/restaurants`);
        const list = res.data?.data || res.data?.restaurant || [];
        const found = list.find((r) => r._id === id || r.name?.toLowerCase() === id?.toLowerCase());
        setRestaurant(found || null);
      } catch (err) {
        console.error('Error fetching restaurant detail:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantDetail();
  }, [id, url]);

  // Find menu items matching this restaurant name/id or category
  const restaurantItems = food_list.filter((item) => {
    if (!restaurant) return true;
    const matchName = item.restaurantName?.toLowerCase() === restaurant.name?.toLowerCase();
    const matchOwner = item.ownerName?.toLowerCase() === restaurant.ownerName?.toLowerCase();
    const matchId = item.restaurantId === restaurant._id;
    return matchName || matchOwner || matchId;
  });

  // Fallback to full list if no direct items found
  const itemsToDisplay = restaurantItems.length > 0 ? restaurantItems : food_list;

  if (loading) {
    return (
      <div className="container text-center" style={{ padding: '100px 0', minHeight: '60vh' }}>
        <i className="fas fa-spinner fa-spin fa-2x text-danger"></i>
        <p style={{ marginTop: '14px', color: '#868e96' }}>Loading restaurant menu...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container text-center" style={{ padding: '80px 20px', minHeight: '60vh' }}>
        <h2>Restaurant Not Found</h2>
        <p style={{ color: '#868e96', marginTop: '10px' }}>The requested restaurant profile could not be located.</p>
        <button type="button" className="btn-outline" onClick={() => navigate('/restaurants')} style={{ marginTop: '20px' }}>
          <i className="fas fa-arrow-left"></i> Back to Restaurants
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ minHeight: '80vh', padding: '30px 20px' }}>
      {/* Back Button */}
      <button type="button" className="btn-outline" onClick={() => navigate('/restaurants')} style={{ marginBottom: '24px' }}>
        <i className="fas fa-arrow-left"></i> Back to Restaurants
      </button>

      {/* Restaurant Header */}
      <div className="restaurant-header">
        <div className="restaurant-image-wrapper">
          <img
            src={restaurant.imageUrl || (restaurant.image ? `${url}/images/${restaurant.image}` : '/placeholder-restaurant.jpg')}
            alt={restaurant.name}
            className="restaurant-detail-image"
            onError={(e) => {
              e.target.src = '/placeholder-restaurant.jpg';
            }}
          />
        </div>

        <div className="restaurant-info">
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#212529' }}>{restaurant.name}</h2>
          <p style={{ color: '#495057', fontSize: '1.05rem', margin: '6px 0' }}>
            <i className="fas fa-utensils" style={{ color: '#e23744', marginRight: '6px' }}></i>
            {restaurant.cuisine || 'Multi-Cuisine'}
          </p>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginTop: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.95rem', color: '#212529', fontWeight: 600 }}>
              <i className="fas fa-star" style={{ color: '#fcc419', marginRight: '4px' }}></i>
              {restaurant.rating || 4.5} Rating
            </span>
            <span style={{ fontSize: '0.95rem', color: '#495057' }}>
              <i className="fas fa-clock" style={{ color: '#868e96', marginRight: '4px' }}></i>
              {restaurant.deliveryTime || '20-30 min'} Delivery
            </span>
          </div>
        </div>
      </div>

      <hr style={{ margin: '30px 0', border: 0, borderTop: '1px solid #e9ecef' }} />

      {/* Menu Title */}
      <h3 className="section-title">Menu Offerings</h3>

      {/* Menu Items Grid */}
      {itemsToDisplay.length === 0 ? (
        <p style={{ color: '#868e96' }}>No menu items available for this kitchen currently.</p>
      ) : (
        <div className="menu-grid">
          {itemsToDisplay.map((item) => {
            const quantity = cartItems[item._id] || 0;

            return (
              <div key={item._id} className="menu-item-card">
                <div className="item-img">
                  <img
                    src={item.imageUrl || (item.image ? `${url}/images/${item.image}` : '/placeholder-food.jpg')}
                    alt={item.name}
                    className="menu-item-image"
                    onError={(e) => {
                      e.target.src = '/placeholder-food.jpg';
                    }}
                  />
                </div>

                <h4>{item.name}</h4>
                <p className="desc" style={{ color: '#868e96', fontSize: '0.88rem', margin: '8px 0 16px' }}>
                  {item.description}
                </p>

                <div className="bottom">
                  <span className="price">${Number(item.price || 0).toFixed(2)}</span>

                  {quantity > 0 ? (
                    <div className="qty-control">
                      <button type="button" onClick={() => removeFromCart(item._id)}>
                        -
                      </button>
                      <span>{quantity}</span>
                      <button type="button" onClick={() => addToCart(item._id, item)}>
                        +
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="add-btn" onClick={() => addToCart(item._id, item)}>
                      Add to Cart
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;