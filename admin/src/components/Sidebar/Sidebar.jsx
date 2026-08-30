import './Sidebar.css'
import { NavLink } from 'react-router-dom'

const Sidebar = () => {
  return (
    <div className='sidebar'>
      <div className="sidebar-options">
        <NavLink to='/dashboard' className="sidebar-option">
          <i className="fas fa-th-large"></i>
          <p>Dashboard</p>
        </NavLink>
        <NavLink to='/users' className="sidebar-option">
          <i className="fas fa-users"></i>
          <p>Manage Users</p>
        </NavLink>
        <NavLink to='/restaurants' className="sidebar-option">
          <i className="fas fa-store"></i>
          <p>Restaurants</p>
        </NavLink>
        <NavLink to='/categories' className="sidebar-option">
          <i className="fas fa-tags"></i>
          <p>Categories</p>
        </NavLink>
        <NavLink to='/coupons' className="sidebar-option">
          <i className="fas fa-ticket-alt"></i>
          <p>Coupons</p>
        </NavLink>
        <NavLink to='/add' className="sidebar-option">
          <i className="fas fa-plus-circle"></i>
          <p>Add Items</p>
        </NavLink>
        <NavLink to='/list' className="sidebar-option">
          <i className="fas fa-list-ul"></i>
          <p>List Items</p>
        </NavLink>
        <NavLink to='/orders' className="sidebar-option">
          <i className="fas fa-shopping-bag"></i>
          <p>Orders</p>
        </NavLink>
      </div>
    </div>
  )
}

export default Sidebar
