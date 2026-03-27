import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  Shirt, 
  Sparkles, 
  Utensils, 
  Briefcase, 
  Home as HomeIcon, 
  Coffee, 
  ShoppingBag, 
  ChevronRight
} from 'lucide-react';

// Icon Map from context strings
const iconMap = {
  'Shirt': Shirt,
  'Sparkles': Sparkles,
  'Utensils': Utensils,
  'Briefcase': Briefcase,
  'Home': HomeIcon,
  'Coffee': Coffee,
};

const Home = () => {
  const { products, categories } = useAppContext();
  const [activeCategory, setActiveCategory] = useState(null);

  // Filter products by category if selected
  const displayProducts = activeCategory 
    ? products.filter(p => p.category === activeCategory)
    : products;

  return (
    <div className="container">
      <div className="flex gap-8" style={{ alignItems: 'flex-start', paddingBottom: '3rem' }}>
        
        {/* Left Sidebar - Categories */}
        <aside style={{ width: '280px', flexShrink: 0, position: 'sticky', top: '2rem' }} className="glass-panel">
          <div style={{ padding: '1.5rem' }}>
            <h2 className="h3" style={{ marginBottom: '1.5rem', fontWeight: 700 }}>Categorías</h2>
            <ul className="flex flex-col gap-2">
              <li>
                <button 
                  onClick={() => setActiveCategory(null)}
                  className="flex items-center w-full text-left"
                  style={{ 
                    padding: '0.75rem 1rem', 
                    borderRadius: 'var(--radius-sm)',
                    transition: 'all 0.2s ease',
                    backgroundColor: activeCategory === null ? 'var(--accent-color)' : 'transparent',
                    color: activeCategory === null ? '#fff' : 'inherit',
                    fontWeight: activeCategory === null ? 600 : 400
                  }}
                  onMouseOver={(e) => {
                    if (activeCategory !== null) e.currentTarget.style.backgroundColor = 'var(--border-color)';
                  }}
                  onMouseOut={(e) => {
                    if (activeCategory !== null) e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <ShoppingBag size={18} style={{ marginRight: '12px' }} />
                  <span style={{ flex: 1 }}>Todos</span>
                  <ChevronRight size={16} style={{ opacity: activeCategory === null ? 1 : 0.5 }} />
                </button>
              </li>
              
              {categories.map((cat) => {
                const IconComponent = iconMap[cat.icon] || ShoppingBag;
                const isActive = activeCategory === cat.id;
                
                return (
                  <li key={cat.id}>
                    <button 
                      onClick={() => setActiveCategory(cat.id)}
                      className="flex items-center w-full text-left"
                      style={{ 
                        padding: '0.75rem 1rem', 
                        borderRadius: 'var(--radius-sm)',
                        transition: 'all 0.2s ease',
                        backgroundColor: isActive ? 'var(--accent-color)' : 'transparent',
                        color: isActive ? '#fff' : 'inherit',
                        fontWeight: isActive ? 600 : 400
                      }}
                      onMouseOver={(e) => {
                        if (!isActive) e.currentTarget.style.backgroundColor = 'var(--border-color)';
                      }}
                      onMouseOut={(e) => {
                        if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <IconComponent size={18} style={{ marginRight: '12px' }} />
                      <span style={{ flex: 1 }}>{cat.name}</span>
                      <ChevronRight size={16} style={{ opacity: isActive ? 1 : 0.5 }} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Main Content - Products */}
        <div style={{ flex: 1 }}>
          <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
            <h1 className="h1">Descubre Lo Mejor</h1>
            <span className="text-muted" style={{ fontWeight: 500 }}>
              {displayProducts.length} producto{displayProducts.length !== 1 ? 's' : ''}
            </span>
          </div>
          
          <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {displayProducts.map(product => (
              <div 
                key={product.id} 
                className="glass-panel" 
                style={{ 
                  overflow: 'hidden', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                }}
              >
                {/* Product Image */}
                <div 
                  style={{ 
                    height: '240px', 
                    backgroundColor: 'var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {product.imageUrl ? (
                    <img 
                      src={product.imageUrl} 
                      alt={product.title} 
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        transition: 'transform 0.5s ease'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  ) : (
                    <ShoppingBag size={48} className="text-muted" />
                  )}
                  <div 
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      color: '#000',
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-full)',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      backdropFilter: 'blur(8px)'
                    }}
                  >
                    ${product.price.toFixed(2)}
                  </div>
                </div>
                
                {/* Product Info */}
                <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 className="h3" style={{ fontSize: '1.25rem', marginBottom: '0.5rem', lineHeight: '1.3' }}>
                    {product.title}
                  </h3>
                  <p className="text-sm text-muted" style={{ marginBottom: '1.5rem', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {product.description}
                  </p>
                  
                  <Link 
                    to={`/product/${product.id}`}
                    className="w-full flex justify-center items-center"
                    style={{
                      backgroundColor: 'var(--surface-color)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      padding: '0.85rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      fontWeight: 600,
                      transition: 'all 0.2s ease',
                      width: '100%',
                      marginTop: 'auto',
                      textDecoration: 'none'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--text-primary)';
                      e.currentTarget.style.color = 'var(--bg-color)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--surface-color)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                  >
                    Detalles del Producto
                  </Link>
                </div>
              </div>
            ))}
          </div>
          
          {displayProducts.length === 0 && (
            <div 
              className="glass-panel flex flex-col items-center justify-center text-center gap-4" 
              style={{ padding: '4rem 2rem', marginTop: '2rem' }}
            >
              <ShoppingBag size={64} className="text-muted" style={{ opacity: 0.5 }} />
              <h2 className="h2" style={{ color: 'var(--text-secondary)' }}>No hay productos</h2>
              <p className="text-muted text-lg">No encontramos productos testeados en esta categoría todavía.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
