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
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import './Home.css';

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

  const displayProducts = activeCategory 
    ? products.filter(p => p.category === activeCategory)
    : products;

  const activeCategoryName = activeCategory 
    ? categories.find(c => c.id === activeCategory)?.name 
    : null;

  return (
    <div className="container home-page">
      {/* Hero Banner */}
      <div className="home-hero">
        <h1 className="home-hero-title">
          Vitrina Empresarial Digital de <span>Soledad</span>
        </h1>
        <p className="home-hero-subtitle">
          Explora los emprendimientos y productos de los microempresarios de nuestro municipio.
        </p>
      </div>

      {/* Layout: Sidebar + Products */}
      <div className="home-layout">
        
        {/* Sidebar - Categories */}
        <aside className="home-sidebar">
          <div className="home-sidebar-header">Categorías</div>
          <ul className="home-sidebar-list">
            <li>
              <button 
                className={`home-cat-btn ${activeCategory === null ? 'active' : ''}`}
                onClick={() => setActiveCategory(null)}
              >
                <div className="cat-icon"><ShoppingBag size={16} /></div>
                <span className="cat-name">Todos</span>
                <ChevronRight size={15} className="cat-arrow" />
              </button>
            </li>
            {categories.map((cat) => {
              const IconComponent = iconMap[cat.icon] || ShoppingBag;
              const isActive = activeCategory === cat.id;
              return (
                <li key={cat.id}>
                  <button 
                    className={`home-cat-btn ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    <div className="cat-icon"><IconComponent size={16} /></div>
                    <span className="cat-name">{cat.name}</span>
                    <ChevronRight size={15} className="cat-arrow" />
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Main Content */}
        <div className="home-main">
          <div className="home-main-header">
            <h2 className="home-main-title">
              {activeCategoryName ? activeCategoryName : 'Todos los Productos'}
            </h2>
            <span className="home-products-count">
              {displayProducts.length} producto{displayProducts.length !== 1 ? 's' : ''}
            </span>
          </div>

          {displayProducts.length > 0 ? (
            <div className="home-products-grid">
              {displayProducts.map(product => (
                <div key={product.id} className="home-product-card">
                  {/* Image */}
                  <div className="home-product-img-wrap">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.title} />
                    ) : (
                      <div className="home-product-img-placeholder">
                        <ShoppingBag size={48} />
                      </div>
                    )}
                    <div className="home-product-price-tag">
                      ${product.price.toFixed(2)}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="home-product-body">
                    <h3 className="home-product-title">{product.title}</h3>
                    <p className="home-product-desc">{product.description}</p>
                    <Link to={`/product/${product.id}`} className="home-product-link">
                      Ver Detalles <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="home-empty-state">
              <ShoppingBag size={56} />
              <h2>No hay productos</h2>
              <p>No encontramos productos en esta categoría todavía.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;