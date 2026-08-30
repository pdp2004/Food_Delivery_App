import axios from 'axios';

const API_URL = 'http://localhost:3000';
axios.defaults.baseURL = API_URL;

// Get cart from backend and map to the frontend structure
export const getCartFromBackend = async () => {
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const cartRes = await axios.get('/api/cart/get', {
      headers: { token, Authorization: `Bearer ${token}` }
    });

    const cartData = cartRes.data?.cartData || {};

    const activeItemIds = Object.keys(cartData).filter(id => cartData[id] > 0);
    if (activeItemIds.length === 0) return null;

    // Fetch food list directly
    const foodRes = await axios.get('/api/food/list');
    const foods = foodRes.data?.data || [];

    const items = [];
    let storeName = "FoodDash Store";

    for (const itemId of activeItemIds) {
      const quantity = cartData[itemId];
      const foundItem = foods.find(it => it._id === itemId || it.id === itemId);

      if (foundItem) {
        if (foundItem.restaurantName || foundItem.ownerName) {
          storeName = foundItem.restaurantName || foundItem.ownerName;
        }
        items.push({
          menuItemId: itemId,
          name: foundItem.name,
          price: foundItem.price,
          quantity,
          image: foundItem.image
        });
      }
    }

    if (items.length > 0) {
      return {
        restaurantId: "seller-store",
        restaurantName: storeName,
        items,
      };
    }
    return null;
  } catch (err) {
    console.error('Error fetching cart from backend:', err);
    return null;
  }
};

export const addToCartBackend = async (itemId) => {
  const token = localStorage.getItem('token');
  if (!token) return;
  const res = await axios.post('/api/cart/add', { itemId }, {
    headers: { token, Authorization: `Bearer ${token}` }
  });
  return res.data;
};

export const removeFromCartBackend = async (itemId) => {
  const token = localStorage.getItem('token');
  if (!token) return;
  const res = await axios.post('/api/cart/remove', { itemId }, {
    headers: { token, Authorization: `Bearer ${token}` }
  });
  return res.data;
};

