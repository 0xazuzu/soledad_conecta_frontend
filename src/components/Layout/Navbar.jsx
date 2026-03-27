import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Sun, Moon, ShoppingBag, User } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import Button from '../UI/Button';
import SearchBar from '../UI/SearchBar';
import './Navbar.css';

const Navbar = () => {
  const { theme, toggleTheme, currentUser, loginAs, users } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');

  const hideSearch = location.pathname.startsWith('/admin') || location.pathname.startsWith('/entrepreneur');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <header className="navbar-container">
      <div className="container nav-content">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <ShoppingBag size={24} className="nav-logo-icon" />
          <span className="nav-logo-text">Antigravity Market</span>
        </Link>

        {/* Search Bar - Oculto en dashboards porque tienen el suyo propio */}
        {!hideSearch ? (
          <div className="nav-search-form" style={{ flex: 1, maxWidth: '400px', margin: '0 2rem' }}>
            <SearchBar 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              onSubmit={handleSearch} 
              placeholder="Buscar productos, marcas y más..."
            />
          </div>
        ) : (
          <div style={{ flex: 1 }}></div> /* Espaciador para mantener el layout */
        )}

        {/* Actions */}
        <div className="nav-actions">
          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="theme-toggle-btn" aria-label="Toggle theme">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {/* User / Role Switcher (MVP Demo) */}
          <div className="role-switcher-dropdown">
            <button className="user-menu-btn">
              <User size={20} />
              <span className="user-name">
                {currentUser ? currentUser.name : 'Invitado'}
              </span>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-title">Simular Sesión:</div>
              <button 
                className={!currentUser ? 'active' : ''} 
                onClick={() => { loginAs(null); navigate('/'); }}
              >
                Invitado
              </button>
              {users.map(u => (
                <button 
                  key={u.id}
                  className={currentUser?.id === u.id ? 'active' : ''} 
                  onClick={() => { 
                    loginAs(u.id); 
                    navigate(u.role === 'Admin' ? '/admin' : '/entrepreneur');
                  }}
                >
                  {u.name} ({u.role})
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
