import React, { useContext } from 'react';
import './Sidebar.css';
import { NavLink } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';

const Sidebar = () => {
  const { token } = useContext(StoreContext);

  if (!token) return null;

  return (
    <div className='sidebar'>
      <div className="sidebar-options">
        <NavLink to='/dashboard' className="sidebar-option">
          <i className="fas fa-th-large"></i>
          <p>Dashboard</p>
        </NavLink>

        <NavLink to='/menu' className="sidebar-option">
          <i className="fas fa-utensils"></i>
          <p>Menu</p>
        </NavLink>

        <NavLink to='/orders' className="sidebar-option">
          <i className="fas fa-shopping-bag"></i>
          <p>Orders</p>
        </NavLink>

        <NavLink to='/analytics' className="sidebar-option">
          <i className="fas fa-chart-line"></i>
          <p>Analytics</p>
        </NavLink>

        <NavLink to='/restaurant-profile' className="sidebar-option">
          <i className="fas fa-store"></i>
          <p>Restaurant Profile</p>
        </NavLink>

        <NavLink to='/profile' className="sidebar-option">
          <i className="fas fa-user-cog"></i>
          <p>Account Profile</p>
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
