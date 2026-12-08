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
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-appointments' : '/'} className="navbar-brand">
          <span className="brand-cross">+</span>
          MediSlot Clinic
        </Link>

        <div className="navbar-links">
          {!token ? (
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Patient &amp; Doctor Portal
            </Link>
          ) : (
            <>
              <Link
                to="/book"
                className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
              >
                Book Visit
              </Link>
              <Link
                to="/my-appointments"
                className={`nav-link ${
                  location.pathname === '/my-appointments' ? 'active' : ''
                }`}
              >
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link
                  to="/doctor"
                  className={`nav-link ${
                    location.pathname === '/doctor' ? 'active' : ''
                  }`}
                >
                  Doctor Panel
                </Link>
              )}
              <span className="nav-user">
                {user?.name} · {role}
              </span>
              <button
                type="button"
                className="nav-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
