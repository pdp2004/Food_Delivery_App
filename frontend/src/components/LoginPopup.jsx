import { useState, useContext } from 'react';
import { loginUser, registerUser } from '../services/authService';
import { StoreContext } from '../context/StoreContext';
import { toast } from 'react-toastify';
import './LoginPopup.css';

const LoginPopup = () => {
  const { setShowLogin, setToken, setUser } = useContext(StoreContext);

  const [currState, setCurrState] = useState('Login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    let result;
    if (currState === 'Login') {
      result = await loginUser(formData.email, formData.password);
    } else {
      if (!formData.name.trim()) {
        setFormError('Please enter your full name');
        setLoading(false);
        return;
      }
      result = await registerUser(formData.name, formData.email, formData.password);
    }

    setLoading(false);

    if (result.success) {
      const savedToken = localStorage.getItem('token') || result.token;
      setToken(savedToken);
      setUser(result.user);
      toast.success(currState === 'Login' ? 'Successfully logged in!' : 'Successfully registered!');
      setShowLogin(false);
    } else {
      setFormError(result.error || 'Authentication failed. Please try again.');
    }
  };

  // Close popup if background overlay is clicked
  const handleOverlayClick = (e) => {
    if (e.target.classList.contains('login-popup-overlay')) {
      setShowLogin(false);
    }
  };

  return (
    <div className="login-popup-overlay" onClick={handleOverlayClick}>
      <div className="login-popup-container">
        <header className="login-popup-header">
          <h2>{currState}</h2>
          <button
            type="button"
            className="login-popup-close-btn"
            onClick={() => setShowLogin(false)}
            aria-label="Close popup"
          >
            <i className="fas fa-times"></i>
          </button>
        </header>

        {formError && (
          <div className="auth-error" role="alert">
            <i className="fas fa-exclamation-circle" aria-hidden="true"></i>
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {currState === 'Sign Up' && (
            <div className="input-group">
              <label htmlFor="popup-name">Full Name</label>
              <input
                id="popup-name"
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
          )}

          <div className="input-group">
            <label htmlFor="popup-email">Email Address</label>
            <input
              id="popup-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="input-group">
            <label htmlFor="popup-password">Password</label>
            <div className="password-wrapper">
              <input
                id="popup-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                minLength={currState === 'Sign Up' ? 6 : undefined}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                <span>Submitting...</span>
              </>
            ) : (
              currState
            )}
          </button>
        </form>

        <footer className="auth-footer">
          {currState === 'Login' ? (
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                className="switch-auth-mode-btn"
                onClick={() => {
                  setCurrState('Sign Up');
                  setFormError('');
                }}
              >
                Create Account
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button
                type="button"
                className="switch-auth-mode-btn"
                onClick={() => {
                  setCurrState('Login');
                  setFormError('');
                }}
              >
                Login
              </button>
            </p>
          )}
        </footer>
      </div>
    </div>
  );
};

export default LoginPopup;
