import React, { useState, useEffect, useRef } from 'react';
import { Search, ShoppingBag, Store, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { searchProducts, searchBusinesses, formatCOP } from '../../services/api';

const SearchBar = ({ value, onChange, onSubmit, placeholder = "Buscar..." }) => {
  const [results, setResults] = useState({ products: [], businesses: [] });
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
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
  }, [value]);

  const handleResultClick = (path) => {
    setShowDropdown(false);
    navigate(path);
  };

  const totalResults = results.products.length + results.businesses.length;

  return (
    <div className="search-bar-wrapper" ref={dropdownRef} style={{ width: '100%', position: 'relative' }}>
      <form onSubmit={onSubmit} style={{ width: '100%' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder={placeholder}
            value={value}
            onChange={onChange}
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
            onFocus={() => value.trim().length >= 2 && totalResults > 0 && setShowDropdown(true)}
          />
          {loading && (
            <Loader2 size={16} className="animate-spin" style={{ position: 'absolute', right: '12px', color: 'var(--text-secondary)' }} />
          )}
        </div>
      </form>

      {showDropdown && (value.trim().length >= 2) && (
        <div className="search-dropdown glass-panel" style={{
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
                    <div 
                      key={biz.id} 
                      className="search-item" 
                      onClick={() => handleResultClick(`/business/${biz.id}`)}
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                    >
                      <div style={{ background: 'var(--bg-color)', padding: '0.35rem', borderRadius: 'var(--radius-sm)' }}><Store size={16} /></div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{biz.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{biz.sector}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {results.products.length > 0 && (
                <div className="search-section">
                  <div className="search-section-title" style={{ padding: '0.75rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', borderTop: '1px solid var(--border-color)' }}>Productos</div>
                  {results.products.map(prod => (
                    <div 
                      key={prod.id} 
                      className="search-item" 
                      onClick={() => handleResultClick(`/product/${prod.id}`)}
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                    >
                      <div style={{ background: 'var(--bg-color)', padding: '0.35rem', borderRadius: 'var(--radius-sm)' }}><ShoppingBag size={16} /></div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{prod.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-color)', fontWeight: 600 }}>{formatCOP(prod.price)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div 
                className="search-view-all" 
                onClick={() => handleResultClick(`/search?q=${encodeURIComponent(value)}`)}
                style={{ padding: '0.75rem', textAlign: 'center', fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-color)', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              >
                Ver todos los resultados <ArrowRight size={14} />
              </div>
            </>
          ) : (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              No se encontraron coincidencias para "{value}"
            </div>
          )}
        </div>
      )}
      
      <style>{`
        .search-item:hover { background-color: var(--bg-color) !important; }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default SearchBar;
