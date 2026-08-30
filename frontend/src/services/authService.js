import axios from 'axios';

const API_URL = 'http://localhost:3000';
axios.defaults.baseURL = API_URL;

// Login user
export const loginUser = async (email, password) => {
  try {
    const res = await axios.post('/api/auth/login', {
      email,
      password,
    });

    const { token, user } = res.data;

    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axios.defaults.headers.common['token'] = token;
    }

    return {
      success: true,
      user,
      token,
    };
  } catch (err) {
    return {
      success: false,
      error: err.response?.data?.msg || err.response?.data?.message || 'Invalid email or password',
    };
  }
};

// Register user
export const registerUser = async (name, email, password) => {
  try {
    const res = await axios.post('/api/auth/register', {
      name,
      email,
      password,
    });

    const { token, user } = res.data;

    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axios.defaults.headers.common['token'] = token;
    }

    return {
      success: true,
      user,
      token,
    };
  } catch (err) {
    return {
      success: false,
      error: err.response?.data?.msg || err.response?.data?.message || 'Registration failed',
    };
  }
};