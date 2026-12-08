import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="dock-wrapper">
      <div className="floating-dock">
        <Link to={token ? '/my-appointments' : '/'} className="dock-brand">
          <span className="brand-cross">+</span>
          <span>MediSlot</span>
        </Link>

        <nav className="dock-links">
          {!token ? (
            <Link
              to="/"
              className={`dock-pill ${location.pathname === '/' ? 'active' : ''}`}
            >
              Sign In
            </Link>
          ) : (
            <>
              <Link
                to="/my-appointments"
                className={`dock-pill ${
                  location.pathname === '/my-appointments' ? 'active' : ''
                }`}
              >
                My Visits
              </Link>
              <Link
                to="/book"
                className={`dock-pill ${
                  location.pathname === '/book' ? 'active' : ''
                }`}
              >
                Book Slot
              </Link>
              {role === 'doctor' && (
                <Link
                  to="/doctor"
                  className={`dock-pill ${
                    location.pathname === '/doctor' ? 'active' : ''
                  }`}
                >
                  Doctor Desk
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="dock-user">
            <span className="dock-user-chip">
              {user?.name} ({role})
            </span>
            <button
              type="button"
              className="dock-logout"
              onClick={handleLogout}
            >
              Exit
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
