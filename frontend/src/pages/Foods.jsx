import { useState, useEffect, useContext } from "react";
import { useSearchParams } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import "./Foods.css";
import "./Restaurants.css"; // For reuse of search-box styles

const Foods = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";

  const { food_list, cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  useEffect(() => {
    const cat = searchParams.get("category");
    const s = searchParams.get("search");
    if (cat) setSelectedCategory(cat);
    if (s !== null) setSearchQuery(s);
  }, [searchParams]);

  const categories = [
    "All",
    "Salad",
    "Rolls",
    "Deserts",
    "Sandwich",
    "Cake",
    "Pure Veg",
    "Pasta",
    "Noodles",
  ];

  // Filter foods by selected category and search query
  const filteredFoods = food_list.filter((food) => {
    const matchesCategory =
      selectedCategory === "All" ||
      food.category?.toLowerCase() === selectedCategory.toLowerCase();
    
    const matchesSearch =
      food.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      food.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      food.restaurantName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      food.category?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const getMenuImage = (item) => {
    if (item?.imageUrl) {
      return item.imageUrl;
    }
    if (!item?.image) {
      return "/placeholder-food.jpg";
    }
    return `${url}/images/${item.image}`;
  };

  return (
    <div className="container foods-container">
      {/* Header section with title and search box */}
      <div className="foods-header">
        <h2 className="section-title" style={{ marginBottom: 0 }}>
          Explore Our Dishes
        </h2>
        <div className="search-box" style={{ margin: 0, width: "100%", maxWidth: "360px" }}>
          <input
            type="text"
            placeholder="Search for dishes, categories, or restaurants..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ padding: "10px 18px", fontSize: "0.9rem" }}
          />
          <button type="button" style={{ padding: "10px 20px" }}>
            <i className="fas fa-search"></i>
          </button>
        </div>
      </div>

      {/* Category Chips Container */}
      <div className="category-filter-container">
        <div className="category-chips">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-chip ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Food Grid / Fallback Container */}
      {filteredFoods.length === 0 ? (
        <div className="fallback-container">
          <i className="fas fa-utensils"></i>
          <p>No food items found matching your filters. Try selecting a different category or search term.</p>
        </div>
      ) : (
        <div className="foods-grid">
          {filteredFoods.map((item) => {
            const quantity = cartItems[item._id] || 0;

            return (
              <div key={item._id} className="food-card">
                <div className="food-img-wrapper">
                  <img
                    src={getMenuImage(item)}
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
                    <span>{item.restaurantName || "Global / Seeded"}</span>
                  </div>
                  <p className="food-desc">{item.description}</p>

                  <div className="food-card-bottom">
                    <span className="food-price">
                      ${Number(item.price).toFixed(2)}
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
    </div>
  );
};

export default Foods;
