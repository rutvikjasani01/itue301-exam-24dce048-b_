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
    <aside className="sidebar">
      <div className="sidebar-top">
        <Link to={token ? '/my-appointments' : '/'} className="sidebar-brand">
          <span className="brand-cross">+</span>
          <div>
            <div className="brand-title">MediSlot</div>
            <div className="brand-sub">OPD Desk</div>
          </div>
        </Link>

        <nav className="sidebar-nav">
          {!token ? (
            <Link
              to="/"
              className={`side-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Portal Sign In
            </Link>
          ) : (
            <>
              <Link
                to="/my-appointments"
                className={`side-link ${
                  location.pathname === '/my-appointments' ? 'active' : ''
                }`}
              >
                My Appointments
              </Link>
              <Link
                to="/book"
                className={`side-link ${
                  location.pathname === '/book' ? 'active' : ''
                }`}
              >
                Book a Slot
              </Link>
              {role === 'doctor' && (
                <Link
                  to="/doctor"
                  className={`side-link ${
                    location.pathname === '/doctor' ? 'active' : ''
                  }`}
                >
                  Doctor Panel
                </Link>
              )}
            </>
          )}
        </nav>
      </div>

      {token && (
        <div className="sidebar-footer">
          <div className="user-badge">
            <div className="user-avatar">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{role}</div>
            </div>
          </div>
          <button
            type="button"
            className="side-logout"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      )}
    </aside>
  );
}

export default NavBar;
