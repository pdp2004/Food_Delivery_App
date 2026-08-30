import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authService';
import { StoreContext } from '../context/StoreContext';
import '../components/LoginPopup.css';

const Create = () => {
  const navigate = useNavigate();
  const { setToken, setUser } = useContext(StoreContext);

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

    if (!formData.name.trim()) {
      setFormError('Please enter your full name');
      return;
    }

    setLoading(true);
    const result = await registerUser(formData.name, formData.email, formData.password);
    setLoading(false);

    if (result.success) {
      if (result.user) {
        setUser(result.user);
      }
      if (result.token) {
        setToken(result.token);
      } else {
        setToken(localStorage.getItem('token'));
      }
      navigate('/');
    } else {
      setFormError(result.error || 'Failed to create account.');
    }
  };

  return (
    <div className="auth-container">
      <main className="auth-wrapper">
        <header className="auth-header">
          <h2>Create Account</h2>
          <p className="auth-subtitle">Create an account to start ordering delicious food.</p>
        </header>

        {formError && (
          <div className="auth-error" role="alert">
            <i className="fas fa-exclamation-circle" aria-hidden="true"></i>
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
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
            <label htmlFor="password">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                minLength={6}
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
                <span>Creating...</span>
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <footer className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Create;