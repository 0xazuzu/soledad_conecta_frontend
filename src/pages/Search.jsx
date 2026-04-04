import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Store } from 'lucide-react';
import { searchProducts, searchBusinesses, formatCOP } from '../services/api';
import './Search.css';

import Skeleton, { ProductCardSkeleton, BusinessCardSkeleton } from '../components/UI/Skeleton';

const sectorLabels = {
  fashion: 'Moda',
  'health-beauty': 'Salud y Belleza',
  food: 'Alimentos',
  services: 'Servicios',
  home: 'Hogar',
  restaurants: 'Restaurantes',
};

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  
  const [products, setProducts] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchResults = async () => {
      setLoading(true);
      try {
        const [productRows, businessRows] = await Promise.all([
          searchProducts(query),
          searchBusinesses(query),
        ]);
        if (cancelled) return;
        const filteredProducts = category
          ? productRows.filter((p) => p.category === category)
          : productRows;
        const filteredBusinesses = category
          ? businessRows.filter((b) => b.sector === category)
          : businessRows;
        setProducts(filteredProducts);
        setBusinesses(filteredBusinesses);
      } catch (error) {
        if (!cancelled) console.error('Error en la búsqueda:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchResults();
    return () => {
      cancelled = true;
    };
  }, [query, category]);

  const summaryLine = useMemo(() => {
    if (query && category) {
      return `Resultados para "${query}" en ${category.replace(/-/g, ' ')}`;
    }
    if (query) return `Resultados para "${query}"`;
    if (category) return `Filtrado por categoría: ${category.replace(/-/g, ' ')}`;
    return 'Explora productos y emprendimientos de la vitrina';
  }, [query, category]);

  const hasAny = products.length > 0 || businesses.length > 0;

  return (
    <div className="search-page container">
      <header className="search-header">
        <h1>Resultados de búsqueda</h1>
        <p className="search-summary">{summaryLine}</p>
      </header>

      {loading ? (
        <div className="search-sections">
           <section className="search-section">
             <div className="search-section-head">
               <Skeleton width="150px" height="1.5rem" />
             </div>
             <div className="businesses-grid">
               {[1, 2, 3].map(i => <BusinessCardSkeleton key={i} />)}
             </div>
           </section>
           <section className="search-section">
             <div className="search-section-head">
               <Skeleton width="150px" height="1.5rem" />
             </div>
             <div className="products-grid">
               {[1, 2, 3, 4].map(i => <ProductCardSkeleton key={i} />)}
             </div>
           </section>
        </div>
      ) : !hasAny ? (
        <div className="search-empty">
          <h2>No encontramos resultados</h2>
          <p>Prueba con otras palabras (nombre del negocio, sector o producto) o revisa las categorías en inicio.</p>
        </div>
      ) : (
        <div className="search-sections">
          {businesses.length > 0 && (
            <section className="search-section" aria-labelledby="search-businesses-heading">
              <div className="search-section-head">
                <h2 id="search-businesses-heading" className="search-section-title">
                  Emprendimientos
                </h2>
                <span className="search-section-count">{businesses.length}</span>
              </div>
              <div className="businesses-grid">
                {businesses.map((b) => (
                  <Link
                    to={`/business/${b.id}`}
                    key={b.id}
                    className="business-card"
                  >
                    <div className="business-card-media">
                      {b.imageUrl ? (
                        <img src={b.imageUrl} alt={b.name} className="business-card-img" />
                      ) : (
                        <div className="business-card-placeholder" aria-hidden>
                          <Store size={36} />
                        </div>
                      )}
                    </div>
                    <div className="business-card-body">
                      <span className="business-card-sector">
                        {sectorLabels[b.sector] || b.sector || 'Emprendimiento'}
                      </span>
                      <h3 className="business-card-name">{b.name}</h3>
                      {b.description && (
                        <p className="business-card-desc">{b.description}</p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {products.length > 0 && (
            <section className="search-section" aria-labelledby="search-products-heading">
              <div className="search-section-head">
                <h2 id="search-products-heading" className="search-section-title">
                  Productos
                </h2>
                <span className="search-section-count">{products.length}</span>
              </div>
              <div className="products-grid">
                {products.map((product) => (
                  <Link to={`/product/${product.id}`} key={product.id} className="product-card">
                    <div className="product-image-container">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.title} className="product-image" />
                      ) : (
                        <div className="product-image" style={{ background: 'var(--bg-secondary)', minHeight: 160 }} />
                      )}
                    </div>
                    <div className="product-content">
                      <span className="product-category capitalize">{product.category}</span>
                      <h3 className="product-title">{product.title}</h3>
                      <p className="product-price">{formatCOP(product.price)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;
