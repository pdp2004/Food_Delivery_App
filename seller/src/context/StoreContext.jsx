import { createContext, useEffect, useState, useCallback } from "react";
import axios from "axios";

// eslint-disable-next-line react-refresh/only-export-components
export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const url = "http://localhost:3000";
  const [token, setToken] = useState(() => localStorage.getItem("providerToken") || "");
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("providerUser");
    return saved ? JSON.parse(saved) : null;
  });
  const [restaurant, setRestaurant] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingRestaurant, setLoadingRestaurant] = useState(false);

  const fetchRestaurant = useCallback(async (authToken) => {
    const activeToken = authToken || token;
    if (!activeToken) return null;

    try {
      setLoadingRestaurant(true);
      const res = await axios.get(`${url}/api/restaurants/owner`, {
        headers: { token: activeToken, Authorization: `Bearer ${activeToken}` }
      });
      if (res.data?.success && res.data.restaurant) {
        setRestaurant(res.data.restaurant);
        setRestaurants([res.data.restaurant]);
        return res.data.restaurant;
      }
    } catch (err) {
      console.error("Error fetching restaurant profile:", err);
    } finally {
      setLoadingRestaurant(false);
    }

    // Fallback synthesis if no profile in DB yet
    if (user) {
      const fallbackRest = {
        _id: user.id || user._id || "seller-store",
        name: user.name ? `${user.name}'s Kitchen` : "Seller Kitchen",
        cuisine: "Multi-Cuisine",
        rating: 4.8,
        deliveryTime: "20-30 min",
        deliveryArea: "All Areas",
        isActive: true,
        image: "placeholder-restaurant.jpg",
        tags: ["Fresh", "Fast Delivery", "Top Rated"]
      };
      setRestaurant(fallbackRest);
      setRestaurants([fallbackRest]);
      return fallbackRest;
    }
    return null;
  }, [token, url, user]);

  const selectRestaurant = (id) => {
    const found = restaurants.find((r) => r._id === id);
    if (found) {
      setRestaurant(found);
    }
  };

  const fetchFoods = useCallback(async (authToken) => {
    const activeToken = authToken || token;
    if (!activeToken) return;

    try {
      const response = await axios.get(`${url}/api/food/owner`, {
        headers: { token: activeToken, Authorization: `Bearer ${activeToken}` }
      });
      if (response.data?.success) {
        setFoods(response.data.data);
      } else {
        const resAll = await axios.get(`${url}/api/food/list`);
        if (resAll.data?.success) {
          setFoods(resAll.data.data);
        }
      }
    } catch (error) {
      console.error("Error fetching foods:", error);
      try {
        const resAll = await axios.get(`${url}/api/food/list`);
        if (resAll.data?.success) {
          setFoods(resAll.data.data);
        }
      } catch (err) {
        console.error(err);
      }
    }
  }, [token, url]);

  const fetchOrders = useCallback(async (authToken) => {
    const activeToken = authToken || token;
    if (!activeToken) return;

    try {
      const response = await axios.get(`${url}/api/orders/owner`, {
        headers: { token: activeToken, Authorization: `Bearer ${activeToken}` }
      });
      if (response.data?.success) {
        setOrders(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  }, [token, url]);

  const logout = () => {
    localStorage.removeItem("providerToken");
    localStorage.removeItem("providerUser");
    localStorage.removeItem("selectedRestaurantId");
    setToken("");
    setUser(null);
    setRestaurant(null);
    setRestaurants([]);
    setFoods([]);
    setOrders([]);
  };

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['token'] = token;
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchRestaurant(token);
      fetchFoods(token);
      fetchOrders(token);
    } else {
      delete axios.defaults.headers.common['token'];
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token, fetchRestaurant, fetchFoods, fetchOrders]);

  const contextValue = {
    url,
    token,
    setToken,
    user,
    setUser,
    restaurant,
    setRestaurant,
    restaurants,
    setRestaurants,
    selectRestaurant,
    foods,
    setFoods,
    orders,
    setOrders,
    loadingRestaurant,
    fetchRestaurant,
    fetchFoods,
    fetchOrders,
    logout
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;
