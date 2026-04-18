import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Store,
  Compass,
  Wallet,
  Tag,
  TrendingUp,
  History,
  Heart,
  AlertTriangle,
  RefreshCcw
} from 'lucide-react';
import Skeleton, { ProductCardSkeleton, ProductScrollSkeleton } from '../components/UI/Skeleton';
import scLogo from '../assets/sc-logo.svg';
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
  const { products, categories, productsLoading, productsError, refreshProducts } = useAppContext();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const productStripRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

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

  // Mock data for groups based on current products
  const recentlyViewed = products.slice(0, 1);
  const favorites = products.slice(1, 2);
  const interested = products.slice(2, 3);
  const under40k = products.filter(p => p.price < 40000);
  const topSellers = products.slice(3, 4);

  const recommendedProducts = useMemo(() => {
    const shuffled = [...products];

    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
    }

    return shuffled.slice(0, 10);
  }, [products]);

  const updateStripControls = () => {
    const strip = productStripRef.current;

    if (!strip) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }

    const atStart = strip.scrollLeft <= 2;
    const atEnd = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;

    setCanScrollLeft(!atStart);
    setCanScrollRight(!atEnd);
  };

  const scrollProductStrip = (direction) => {
    const strip = productStripRef.current;

    if (!strip) return;

    const firstCard = strip.querySelector('.scroll-product-card');
    const cardWidth = firstCard ? firstCard.getBoundingClientRect().width + 16 : 220;

    strip.scrollBy({
      left: direction * cardWidth * 2,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    const frame = requestAnimationFrame(updateStripControls);

    return () => cancelAnimationFrame(frame);
  }, [recommendedProducts]);

  useEffect(() => {
    window.addEventListener('resize', updateStripControls);

    return () => {
      window.removeEventListener('resize', updateStripControls);
    };
  }, []);

  if (productsLoading) {
    return (
      <div className="home-page-wrapper">
        <section className="home-banner-section" style={{ minHeight: '400px' }}>
          <div className="container">
             <Skeleton height="350px" borderRadius="var(--radius-lg)" style={{ marginTop: '1rem' }} />
          </div>
        </section>
        
        <div className="container" style={{ marginTop: '2rem' }}>
          <div className="section-header">
            <Skeleton width="250px" height="2rem" />
            <Skeleton width="100px" height="1rem" />
          </div>
          <ProductScrollSkeleton />

          <div className="section-header" style={{ marginTop: '3rem' }}>
            <Skeleton width="200px" height="2rem" />
            <Skeleton width="120px" height="1rem" />
          </div>
          <div className="home-products-grid" style={{ marginTop: '1.5rem' }}>
            {[1, 2, 4, 5, 6, 7, 8].map(i => <ProductCardSkeleton key={i} />)}
          </div>
        </div>
      </div>
    );
  }

  const isCatalogEmpty = !productsError && products.length === 0;

  return (
    <div className="home-page-wrapper">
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

      {/* Main Banner */}
      <section className="home-banner-section">
        <div className="container">
          <div className="home-banner-slide">
            <div className="banner-content">
              <div className="banner-badge">
                <Compass size={14} /> EXPLORA SOLEDAD
              </div>
              <h1>Vitrina Empresarial Digital de <span>Soledad</span></h1>
              <p className="banner-subtitle">Descubre y contacta directamente a los emprendedores que hacen crecer nuestro municipio.</p>
              <div className="banner-actions">
                <Link to="/emprendimientos" className="banner-btn">
                  <Store size={20} /> Explorar Emprendimientos
                </Link>
              </div>
            </div>
            <img
              src={scLogo}
              alt=""
              className="home-banner-diagonal-logo"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>



      <div className="container" style={{ marginTop: '2rem' }}>
          {productsError ? (
            <section className="home-state-card home-state-error" aria-live="polite">
              <div className="home-state-icon">
                <AlertTriangle size={36} />
              </div>
              <div className="home-state-content">
                <h2>No pudimos conectar con el catálogo</h2>
                <p>
                  Estamos teniendo un problema temporal al obtener los productos. Puedes intentar de nuevo ahora.
                </p>
                <Button variant="accent" onClick={refreshProducts}>
                  <RefreshCcw size={16} /> Reintentar carga
                </Button>
              </div>
            </section>
          ) : isCatalogEmpty ? (
            <section className="home-state-card home-state-empty" aria-live="polite">
              <div className="home-state-icon">
                <ShoppingBag size={36} />
              </div>
              <div className="home-state-content">
                <h2>Aun no hay productos publicados</h2>
                <p>
                  Estamos preparando nuevas ofertas de emprendedores locales. Mientras tanto, puedes explorar el directorio.
                </p>
                <Link to="/emprendimientos" className="home-state-link">
                  Ver emprendimientos <ChevronRight size={16} />
                </Link>
              </div>
            </section>
          ) : (
          <>
          {/* Horizontal Product Strip: Podría gustarte */}
        <section className="home-horizontal-section" aria-label="Productos recomendados">
          <div className="section-header home-recommended-header">
             <h2>Podría gustarte</h2>
             <div className="home-strip-controls" aria-label="Navegación del carrusel de productos">
              <button
                type="button"
                className="home-strip-arrow"
                onClick={() => scrollProductStrip(-1)}
                disabled={!canScrollLeft}
                aria-label="Ver productos anteriores"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="home-strip-arrow"
                onClick={() => scrollProductStrip(1)}
                disabled={!canScrollRight}
                aria-label="Ver productos siguientes"
              >
                <ChevronRight size={18} />
              </button>
             </div>
          </div>
          <div className="horizontal-scroll-container" ref={productStripRef} onScroll={updateStripControls}>
            {recommendedProducts.map(product => (
              <Link 
                to={`/producto/${product.id}`} 
                key={product.id} 
                className="scroll-product-card"
                aria-label={`Ver detalles de ${product.title}`}
              >
                <div className="scroll-product-img">
                  <img src={product.imageUrl} alt={product.title} />
                </div>
                <div className="scroll-product-info">
                  <h3 className="scroll-product-title">{product.title}</h3>
                  {product.oldPrice && <span className="scroll-product-old-price">{formatCOP(product.oldPrice)}</span>}
                  <div className="scroll-product-price-row">
                    <span className="scroll-product-price">{formatCOP(product.price)}</span>
                    {product.discount && <span className="scroll-product-discount" aria-label="Descuento">{product.discount}% OFF</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Regular Grid for All Products (optional search view) */}
        {!activeCategory && (
            <div className="home-main-section">
              <div className="section-header">
                <h2>Ver todas las ofertas</h2>
              </div>
              <div className="home-products-grid">
                {products.slice(0, 8).map(product => (
                  <div key={product.id} className="home-product-card">
                    <div className="home-product-img-wrap">
                      <img src={product.imageUrl} alt={product.title} />
                      <div className="home-product-price-tag">{formatCOP(product.price)}</div>
                    </div>
                    <div className="home-product-body">
                      <h3 className="home-product-title">{product.title}</h3>
                      <p className="home-product-desc">{product.description}</p>
                      <Link 
                        to={`/producto/${product.id}`} 
                        className="home-product-link"
                        aria-label={`Ver detalles de ${product.title}`}
                      >
                        Ver Detalles <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              <div className="home-view-all-footer">
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/buscar')}
                  style={{ marginTop: '2rem', padding: '1rem 3rem' }}
                >
                  Ver Catálogo Completo <ArrowRight size={18} />
                </Button>
              </div>
            </div>
        )}
          </>
          )}
      </div>
    </div>
  );
};

export default Home;