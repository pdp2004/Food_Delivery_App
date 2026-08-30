import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Main Footer Content */}
        <div className="footer-content">
          <div className="footer-col brand-col">
            <h5>
              <i className="fas fa-utensils"></i> FoodDash
            </h5>
            <p>Delivering happiness, one meal at a time.</p>
          </div>

          <div className="footer-col">
            <h5>Quick Links</h5>
            <Link to="/">Home</Link>
            <Link to="/restaurants">Restaurants</Link>
            <a href="#">About Us</a>
          </div>

          <div className="footer-col">
            <h5>Support</h5>
            <a href="#">Help Center</a>
            <a href="#">Contact</a>
            <a href="#">Privacy Policy</a>
          </div>

          <div className="footer-col">
            <h5>Connect</h5>
            <a href="#"><i className="fab fa-instagram"></i> Instagram</a>
            <a href="#"><i className="fab fa-twitter"></i> Twitter</a>
            <a href="#"><i className="fab fa-facebook"></i> Facebook</a>
          </div>
        </div>

        {/* Footer Bottom / Copyright */}
        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} FoodDash. All rights reserved. Built with <i className="fas fa-heart" style={{ color: '#e23744' }}></i>
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;