/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react-hooks/set-state-in-effect */
import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
  const [cartItems, setCartItems] = useState({});
  const url = "http://localhost:3000";
  const [token, setToken] = useState("");
  const [food_list, setFoodList] = useState([]);
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [addedItemPopup, setAddedItemPopup] = useState(null);

  const addToCart = async (itemId, itemObject = null) => {
    setCartItems((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));

    // Find food item details for the popup
    const targetItem = itemObject || food_list.find((item) => item._id === itemId);
    if (targetItem) {
      setAddedItemPopup({ ...targetItem });
    }

    const itemName = targetItem?.name || "Item";
    toast.success(`${itemName} added to cart!`, {
      position: "top-right",
      autoClose: 2000,
    });

    if (token) {
      try {
        const response = await axios.post(
          url + "/api/cart/add",
          { itemId },
          { headers: { token } }
        );
        if (!response.data.success) {
          console.error("Cart sync error:", response.data.message);
        }
      } catch (e) {
        console.error("Error adding to cart on backend:", e);
      }
    }
  };

  const removeFromCart = async (itemId) => {
    setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] - 1 }));
    if (token) {
      try {
        const response = await axios.post(
          url + "/api/cart/remove",
          { itemId },
          { headers: { token } }
        );
        if (response.data.success) {
          toast.success("Item Removed from Cart");
        } else {
          toast.error("Something went wrong");
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const deleteFromCart = async (itemId) => {
    setCartItems((prev) => {
      const updated = { ...prev };
      delete updated[itemId];
      return updated;
    });
    if (token) {
      try {
        const response = await axios.post(
          url + "/api/cart/remove",
          { itemId, deleteAll: true },
          { headers: { token } }
        );
        if (response.data.success) {
          toast.success("Item Deleted from Cart");
        } else {
          toast.error("Something went wrong");
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        let itemInfo = food_list.find((product) => product._id === item);
        if (itemInfo) {
          totalAmount += itemInfo.price * cartItems[item];
        }
      }
    }
    return totalAmount;
  };

  const fetchFoodList = async () => {
    try {
      // Fetch direct foods from /api/food/list
      const foodResponse = await axios.get(url + "/api/food/list");
      if (foodResponse.data.success) {
        setFoodList(foodResponse.data.data);
      } else {
        console.error("Error fetching food list:", foodResponse.data.message);
      }
    } catch (err) {
      console.error("Error fetching food list:", err);
    }
  };

  const loadCardData = async (token) => {
    try {
      const response = await axios.post(
        url + "/api/cart/get",
        {},
        { headers: { token } }
      );
      if (response.data.success) {
        setCartItems(response.data.cartData || {});
      }
    } catch (e) {
      console.error("Error loading cart data:", e);
    }
  };

  useEffect(() => {
    async function loadData() {
      await fetchFoodList();
      if (localStorage.getItem("token")) {
        setToken(localStorage.getItem("token"));
      }
      if (localStorage.getItem("user")) {
        try {
          setUser(JSON.parse(localStorage.getItem("user")));
        } catch (e) {
          console.error("Error parsing user from localStorage:", e);
        }
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    async function fetchUserProfile(authToken) {
      try {
        const response = await axios.get(url + "/api/auth/me", {
          headers: { token: authToken, Authorization: `Bearer ${authToken}` }
        });
        if (response.data?.success && response.data.user) {
          setUser(response.data.user);
          localStorage.setItem("user", JSON.stringify(response.data.user));
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
      }
    }

    if (token) {
      axios.defaults.headers.common['token'] = token;
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      loadCardData(token);
      fetchUserProfile(token);
    } else {
      delete axios.defaults.headers.common['token'];
      delete axios.defaults.headers.common['Authorization'];
      setCartItems({});
    }
  }, [token]);

  const contextValue = {
    food_list,
    fetchFoodList,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    deleteFromCart,
    getTotalCartAmount,
    url,
    token,
    setToken,
    showLogin,
    setShowLogin,
    user,
    setUser,
    appliedCoupon,
    setAppliedCoupon,
    addedItemPopup,
    setAddedItemPopup,
  };
  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};
export default StoreContextProvider;
