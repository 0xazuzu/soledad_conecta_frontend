import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Sun, Moon, User, Store, LayoutDashboard } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { getAuthToken } from '../../services/api';
import SearchBar from '../UI/SearchBar';
import './Navbar.css';

const showDevDemo = import.meta.env.DEV;

const Navbar = () => {
  const { theme, toggleTheme, currentUser, loginAs, users, logout } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (location.pathname === '/search') {
      setSearchTerm(searchParams.get('q') || '');
    }
  }, [location.pathname, searchParams]);

  const hideSearch = location.pathname.startsWith('/admin') || location.pathname.startsWith('/entrepreneur');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  const isGuest = !currentUser;
  const showGuestDropdown = isGuest && showDevDemo;

  return (
    <header className="navbar-container">
      <div className="container nav-content">
        <div className="nav-left">
          <Link to="/" className="nav-logo">
            <span className="nav-logo-text-soledad">SOLEDAD</span>
            <span className="nav-logo-text-conecta">CONECTA</span>
          </Link>

          <nav className="nav-menu">
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
              Vitrina
            </Link>
            <Link to="/emprendimientos" className={`nav-link ${location.pathname === '/emprendimientos' ? 'active' : ''}`}>
              Emprendimientos
            </Link>
          </nav>
        </div>

        {/* Search Bar */}
        {!hideSearch ? (
          <div className="nav-search-wrapper">
            <SearchBar 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              onSubmit={handleSearch} 
              placeholder="Buscar productos, emprendimientos..."
            />
          </div>
        ) : (
          <div className="nav-spacer" />
        )}

        {/* Actions */}
        <div className="nav-actions">
          <button onClick={toggleTheme} className="theme-toggle-btn" aria-label="Cambiar tema">
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          <div className="role-switcher-dropdown">
            {isGuest ? (
              <Link
                to="/login"
                className="user-menu-btn user-menu-btn-link"
                aria-label="Iniciar sesión"
              >
                <User size={16} aria-hidden />
                <span className="user-name-text">Iniciar sesión</span>
              </Link>
            ) : (
              <button type="button" className="user-menu-btn">
                <User size={16} aria-hidden />
                <span className="user-name-text">{currentUser.name}</span>
              </button>
            )}
            {(currentUser || showGuestDropdown) && (
              <div className="dropdown-menu">
                {currentUser?.role === 'Admin' && (
                  <>
                    <div className="dropdown-title">Administración</div>
                    {currentUser.email ? (
                      <div className="dropdown-email">{currentUser.email}</div>
                    ) : null}
                    <Link to="/admin" className="dropdown-nav-link">
                      <LayoutDashboard size={16} aria-hidden />
                      Panel de control
                    </Link>
                    <Link to="/admin/metrics" className="dropdown-nav-link dropdown-nav-link-sub">
                      Métricas
                    </Link>
                  </>
                )}
                {currentUser?.role === 'Entrepreneur' && (
                  <>
                    <div className="dropdown-title">Tu emprendimiento</div>
                    {currentUser.email ? (
                      <div className="dropdown-email">{currentUser.email}</div>
                    ) : null}
                    <Link to="/entrepreneur" className="dropdown-nav-link">
                      <Store size={16} aria-hidden />
                      Mi negocio
                    </Link>
                  </>
                )}
                {currentUser &&
                  currentUser.role !== 'Admin' &&
                  currentUser.role !== 'Entrepreneur' && (
                    <>
                      <div className="dropdown-title">Cuenta</div>
                      {currentUser.email ? (
                        <div className="dropdown-email">{currentUser.email}</div>
                      ) : null}
                      <Link to="/" className="dropdown-nav-link">
                        Ir al inicio
                      </Link>
                    </>
                  )}
                {currentUser && (
                  <button
                    type="button"
                    className="dropdown-logout-btn"
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                  >
                    Cerrar sesión
                  </button>
                )}
                {showGuestDropdown && users.length > 0 && (
                  <>
                    <div className="dropdown-title">Modo demo (local)</div>
                    <button
                      type="button"
                      className={!getAuthToken() ? 'active' : ''}
                      onClick={() => {
                        logout();
                        navigate('/');
                      }}
                    >
                      Sin sesión (invitado)
                    </button>
                    {users.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        className={
                          currentUser?.id === u.id && !getAuthToken() ? 'active' : ''
                        }
                        onClick={() => {
                          loginAs(u.id);
                          navigate(u.role === 'Admin' ? '/admin' : '/entrepreneur');
                        }}
                      >
                        {u.name} ({u.role})
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;