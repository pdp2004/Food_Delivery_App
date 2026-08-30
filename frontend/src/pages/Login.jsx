import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/authService';
import { StoreContext } from '../context/StoreContext';
import '../components/LoginPopup.css';

const Login = () => {
  const navigate = useNavigate();
  const { setToken, setUser } = useContext(StoreContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    const result = await loginUser(email, password);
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
      setFormError(result.error || 'Failed to login. Please try again.');
    }
  };

  return (
    <div className="auth-container">
      <main className="auth-wrapper">
        <header className="auth-header">
          <h2>Login</h2>
          <p className="auth-subtitle">Welcome back! Please login to your account.</p>
        </header>

        {formError && (
          <div className="auth-error" role="alert">
            <i className="fas fa-exclamation-circle" aria-hidden="true"></i>
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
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
                <span>Logging in...</span>
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        <footer className="auth-footer">
          <p>
            Don't have an account? <Link to="/create">Create Account</Link>
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Login;