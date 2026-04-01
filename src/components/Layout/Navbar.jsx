import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Sun, Moon, User } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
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
          <span className="nav-logo-text-soledad">SOLEDAD</span>
          <span className="nav-logo-text-conecta">CONECTA</span>
        </Link>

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
            <button className="user-menu-btn">
              <User size={16} />
              <span className="user-name-text">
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