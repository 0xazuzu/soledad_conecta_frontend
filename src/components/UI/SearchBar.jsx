import React, { useState, useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { Search, ShoppingBag, Store, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { searchProducts, searchBusinesses, formatCOP } from '../../services/api';

const SearchBar = ({ value, onChange, onSubmit, placeholder = "Buscar...", isLocalSearch = false }) => {
  const [results, setResults] = useState({ products: [], businesses: [] });
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [viewAllPressed, setViewAllPressed] = useState(false);
  const dropdownRef = useRef(null);
  const viewAllTimerRef = useRef(null);
  const inputId = useId();
  const dropdownId = `${inputId}-results`;
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (viewAllTimerRef.current) {
        clearTimeout(viewAllTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isLocalSearch) return;

    const timer = setTimeout(async () => {
      if (value.trim().length >= 2) {
        setLoading(true);
        try {
          const [products, businesses] = await Promise.all([
            searchProducts(value),
            searchBusinesses(value)
          ]);
          setResults({ 
            products: products.slice(0, 4), 
            businesses: businesses.slice(0, 3) 
          });
          setShowDropdown(true);
        } catch (error) {
          console.error('Search error:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setResults({ products: [], businesses: [] });
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [value, isLocalSearch]);

  useEffect(() => {
    if (!showDropdown) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowDropdown(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showDropdown]);

  const handleResultClick = (path) => {
    setShowDropdown(false);
    navigate(path);
  };

  const handleViewAllResults = () => {
    if (viewAllTimerRef.current) {
      clearTimeout(viewAllTimerRef.current);
    }
    setViewAllPressed(true);
    setShowDropdown(false);
    viewAllTimerRef.current = window.setTimeout(() => {
      navigate(`/buscar?q=${encodeURIComponent(value)}`);
      setViewAllPressed(false);
      viewAllTimerRef.current = null;
    }, 140);
  };

  const totalResults = results.products.length + results.businesses.length;

  return (
    <div className="search-bar-wrapper" ref={dropdownRef} style={{ width: '100%', position: 'relative' }}>
      <form onSubmit={onSubmit} style={{ width: '100%' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
          <input 
            id={inputId}
            type="text" 
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            aria-label={placeholder}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={dropdownId}
            autoComplete="off"
            style={{
              width: '100%',
              padding: '10px 16px 10px 40px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--surface-color)',
              color: 'var(--text-primary)',
              fontSize: '0.95rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={() => {
              if (!isLocalSearch && value.trim().length >= 2 && totalResults > 0) setShowDropdown(true);
            }}
          />
          {loading && (
            <Loader2 size={16} className="animate-spin" style={{ position: 'absolute', right: '12px', color: 'var(--text-secondary)' }} />
          )}
        </div>
      </form>

      {!isLocalSearch && showDropdown && (value.trim().length >= 2) && createPortal(
        <div
          className="search-focus-overlay"
          onMouseDown={() => setShowDropdown(false)}
          aria-hidden="true"
        />,
        document.body
      )}

      {!isLocalSearch && showDropdown && (value.trim().length >= 2) && (
        <div id={dropdownId} role="listbox" className="search-dropdown glass-panel" style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          left: 0,
          right: 0,
          background: 'var(--surface-color)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)',
          zIndex: 1000,
          maxHeight: '400px',
          overflowY: 'auto',
          padding: '0.5rem'
        }}>
          {totalResults > 0 ? (
            <>
              {results.businesses.length > 0 && (
                <div className="search-section">
                  <div className="search-section-title" style={{ padding: '0.75rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Emprendimientos</div>
                  {results.businesses.map(biz => (
                    <button
                      type="button"
                      key={biz.id} 
                      className="search-item search-item-button"
                      onClick={() => handleResultClick(`/negocio/${biz.id}`)}
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                    >
                      <div style={{ background: 'var(--bg-color)', padding: '0.35rem', borderRadius: 'var(--radius-sm)' }}><Store size={16} /></div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{biz.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{biz.sector}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {results.products.length > 0 && (
                <div className="search-section">
                  <div className="search-section-title" style={{ padding: '0.75rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', borderTop: '1px solid var(--border-color)' }}>Productos</div>
                  {results.products.map(prod => (
                    <button
                      type="button"
                      key={prod.id} 
                      className="search-item search-item-button"
                      onClick={() => handleResultClick(`/producto/${prod.id}`)}
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                    >
                      <div style={{ background: 'var(--bg-color)', padding: '0.35rem', borderRadius: 'var(--radius-sm)' }}><ShoppingBag size={16} /></div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{prod.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-color)', fontWeight: 600 }}>{formatCOP(prod.price)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              
              <button
                type="button"
                className={`search-view-all ${viewAllPressed ? 'pressed' : ''}`}
                onMouseDown={() => setViewAllPressed(true)}
                onClick={handleViewAllResults}
                style={{ padding: '0.85rem 0.9rem', textAlign: 'center', fontSize: '0.9rem', fontWeight: 800, color: 'var(--accent-color)', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.55rem', width: '100%', background: 'transparent', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', cursor: 'pointer', transition: 'background-color 0.15s ease, transform 0.15s ease, color 0.15s ease' }}
              >
                Ver todos los resultados <ArrowRight size={14} />
              </button>
            </>
          ) : (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              No se encontraron coincidencias para "{value}"
            </div>
          )}
        </div>
      )}
      
      <style>{`
        .search-focus-overlay {
          position: fixed;
          inset: 0;
          background: rgba(3, 8, 20, 0.5);
          z-index: 90;
          backdrop-filter: blur(1px);
          -webkit-backdrop-filter: blur(1px);
          animation: searchOverlayIn 0.16s ease-out;
        }
        .search-dropdown {
          z-index: 1000 !important;
        }
        .search-item:hover { background-color: var(--bg-color) !important; }
        .search-item-button { width: 100%; border: none; background: transparent; color: inherit; text-align: left; font-family: inherit; }
        .search-item-button:focus-visible { outline-offset: -1px; }
        .search-view-all:hover { background-color: color-mix(in srgb, var(--accent-yellow-soft) 36%, transparent) !important; }
        .search-view-all.pressed { background-color: color-mix(in srgb, var(--accent-yellow-soft) 62%, transparent) !important; transform: translateY(1px); color: var(--text-primary) !important; }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes searchOverlayIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default SearchBar;
