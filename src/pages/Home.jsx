import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { formatCOP } from '../services/api';
import Modal from '../components/UI/Modal';
import Button from '../components/UI/Button';
import { useEffect } from 'react';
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
  Store,
  Compass
} from 'lucide-react';
import Skeleton from '../components/UI/Skeleton';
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
  const { products, categories, productsLoading } = useAppContext();
  const [activeCategory, setActiveCategory] = useState(null);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    const hasVisited = localStorage.getItem('soledad-conecta-visited');
    if (!hasVisited) {
      setTimeout(() => setShowWelcome(true), 1500);
      localStorage.setItem('soledad-conecta-visited', 'true');
    }
  }, []);

  const displayProducts = activeCategory
    ? products.filter(p => p.category === activeCategory)
    : products;

  const activeCategoryName = activeCategory
    ? categories.find(c => c.id === activeCategory)?.name
    : null;

  if (productsLoading) {
    return (
      <div className="container home-page">
        <div className="home-hero">
          <Skeleton height="150px" borderRadius="var(--radius-lg)" />
        </div>
        <div className="home-layout">
          <aside className="home-sidebar">
            <Skeleton height="300px" />
          </aside>
          <div className="home-main">
            <div className="home-products-grid">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="home-product-card">
                  <Skeleton height="220px" borderRadius="0" />
                  <div style={{ padding: '1rem' }}>
                    <Skeleton width="80%" height="24px" />
                    <Skeleton width="90%" height="16px" style={{ marginTop: '10px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container home-page">
      <Modal
        isOpen={showWelcome}
        onClose={() => setShowWelcome(false)}
        title="¡Bienvenido a Soledad Conecta!"
        footer={
          <Button variant="accent" onClick={() => setShowWelcome(false)} style={{ width: '100%' }}>
            ¡Empezar a explorar!
          </Button>
        }
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👋</div>
          <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Tu conexión con el emprendimiento local.
          </p>
          <p style={{ color: 'var(--text-secondary)' }}>
            Esta plataforma ha sido creada para que descubras los mejores productos y servicios de nuestra gente en Soledad. 
            ¡Apoyemos lo nuestro!
          </p>
        </div>
      </Modal>

      <section className="home-hero" aria-label="Introducción">
        <div className="home-hero-bg" />
        <div className="home-hero-content">
          <div className="home-hero-tag">
            <Compass size={14} /> EXPLORA SOLEDAD
          </div>
          <h1 className="home-hero-title">
            Vitrina Empresarial Digital de <span>Soledad</span>
          </h1>
          <p className="home-hero-subtitle">
            Descubre y contacta directamente a los emprendedores que hacen crecer nuestro municipio.
          </p>
          <div className="home-hero-actions">
            <Link to="/emprendimientos" className="home-hero-btn home-hero-btn-accent">
              <Store size={18} aria-hidden />
              Explorar Emprendimientos
            </Link>
          </div>
        </div>
      </section>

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
                      {formatCOP(product.price)}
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