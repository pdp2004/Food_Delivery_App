import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';
import axios from 'axios';
import foodImg from '../assets/food.jfif';
import './Home.css';
import './Foods.css';

const Home = () => {
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  const { food_list, url, cartItems, addToCart, removeFromCart } = useContext(StoreContext);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${url}/api/category/list`);
        if (res.data?.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, [url]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/foods?search=${encodeURIComponent(search)}`);
    } else {
      navigate('/foods');
    }
  };

  const popularDishes = food_list.slice(0, 8);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-container">
          <div className="hero-content">
            <h1>Delicious food, <br />delivered to you.</h1>
            <p>Explore delicious dishes prepared fresh by top seller kitchens, order your favorites, and get fast delivery.</p>
            <form onSubmit={handleSearchSubmit} className="search-box">
              <input
                type="text"
                placeholder="Search for dishes, category, or kitchen..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit">
                <i className="fas fa-search"></i> Search
              </button>
            </form>
          </div>
          <div className="hero-image">
            <img src={foodImg} alt="Delicious Food" />
          </div>
        </div>
      </section>

      {/* Explore Categories Section */}
      {categories.length > 0 && (
        <div className="container">
          <section className="categories-section">
            <h2 className="section-title">Explore Categories</h2>
            <div className="categories-grid">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="category-card-home"
                  onClick={() => navigate(`/foods?category=${encodeURIComponent(cat.name)}`)}
                >
                  <div className="category-img-wrapper">
                    <img
                      src={cat.imageUrl || `${url}/images/${cat.image}`}
                      alt={cat.name}
                      onError={(e) => {
                        e.target.src = "/placeholder-food.jpg";
                      }}
                    />
                  </div>
                  <span>{cat.name}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Popular Dishes Section */}
      <div className="container">
        <section style={{ padding: '40px 0' }}>
          <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 className="section-title" style={{ margin: 0 }}>Popular Food Dishes</h2>
            <button className="add-btn" onClick={() => navigate('/foods')} style={{ padding: '8px 20px' }}>
              View All Dishes <i className="fas fa-arrow-right"></i>
            </button>
          </div>

          {popularDishes.length === 0 ? (
            <div className="text-center" style={{ padding: '40px 0' }}>
              <i className="fas fa-spinner fa-spin fa-2x text-danger"></i>
              <p style={{ marginTop: '10px', color: '#868e96' }}>Loading delicious dishes...</p>
            </div>
          ) : (
            <div className="foods-grid">
              {popularDishes.map((item) => {
                const quantity = cartItems[item._id] || 0;

                return (
                  <div key={item._id} className="food-card">
                    <div className="food-img-wrapper">
                      <img
                        src={item.imageUrl || (item.image ? `${url}/images/${item.image}` : "/placeholder-food.jpg")}
                        alt={item.name}
                        onError={(e) => {
                          e.target.src = "/placeholder-food.jpg";
                        }}
                      />
                      {item.category && (
                        <span className="food-category-badge">{item.category}</span>
                      )}
                    </div>

                    <div className="food-card-body">
                      <h3>{item.name}</h3>
                      <div className="food-restaurant-tag">
                        <i className="fas fa-store"></i>
                        <span>{item.ownerName || item.restaurantName || "Chef Kitchen"}</span>
                      </div>
                      <p className="food-desc">{item.description}</p>

                      <div className="food-card-bottom">
                        <span className="food-price">
                          ${Number(item.price || 0).toFixed(2)}
                        </span>

                        {quantity > 0 ? (
                          <div className="qty-control">
                            <button
                              type="button"
                              onClick={() => removeFromCart(item._id)}
                            >
                              -
                            </button>
                            <span>{quantity}</span>
                            <button
                              type="button"
                              onClick={() => addToCart(item._id, item)}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="add-btn"
                            onClick={() => addToCart(item._id, item)}
                          >
                            Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Home;
