import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const StoreContext = createContext(null);

axios.defaults.baseURL = "http://localhost:3000";

const StoreContextProvider = (props) => {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [admin, setAdmin] = useState(() => localStorage.getItem("admin") === "true");

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['token'] = token;
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['token'];
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  const contextValue = {
    token,
    setToken,
    admin,
    setAdmin,
  };
  return (
    <StoreContext.Provider value={contextValue}>
      {props.children}
    </StoreContext.Provider>
  );
};
export default StoreContextProvider;
