import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { searchProducts, formatCOP } from '../services/api';
import './Search.css';

import Skeleton, { ProductCardSkeleton } from '../components/UI/Skeleton';

const PRODUCTS_PER_PAGE = 12;

const sectorLabels = {
  moda: 'Moda',
  'salud-belleza': 'Salud y Belleza',
  alimentos: 'Alimentos',
  servicios: 'Servicios',
  hogar: 'Hogar',
  restaurantes: 'Restaurantes',
};

const sectorAliases = {
  fashion: 'moda',
  moda: 'moda',
  'health-beauty': 'salud-belleza',
  salud: 'salud-belleza',
  belleza: 'salud-belleza',
  'salud y belleza': 'salud-belleza',
  'salud-belleza': 'salud-belleza',
  food: 'alimentos',
  alimentos: 'alimentos',
  comida: 'alimentos',
  services: 'servicios',
  servicio: 'servicios',
  servicios: 'servicios',
  home: 'hogar',
  hogar: 'hogar',
  restaurants: 'restaurantes',
  restaurante: 'restaurantes',
  restaurantes: 'restaurantes',
};

const normalizeSector = (value) => {
  if (!value) return '';
  const key = String(value)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/_/g, '-');
  return sectorAliases[key] || key;
};

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useAppContext();
  const query = searchParams.get('q') || '';
  const categoryRaw = searchParams.get('category') || '';
  const category = normalizeSector(categoryRaw);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const [selectedCategory, setSelectedCategory] = useState(category);
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSelectedCategory(category);
  }, [category]);

  useEffect(() => {
    let cancelled = false;
    const fetchResults = async () => {
      setLoading(true);
      try {
        const productRows = await searchProducts(query);
        if (cancelled) return;
        const filteredProducts = selectedCategory
          ? productRows.filter((p) => p.category === selectedCategory)
          : productRows;
        setProducts(filteredProducts);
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
  }, [query, selectedCategory]);

  const updateCategory = (nextCategory) => {
    const params = new URLSearchParams(searchParams);
    if (nextCategory) {
      params.set('category', normalizeSector(nextCategory));
    } else {
      params.delete('category');
    }
    params.delete('page');
    setSearchParams(params);
    setSelectedCategory(nextCategory);
  };

  const categoryOptions = useMemo(() => Object.entries(sectorLabels).map(([id, name]) => ({ id, name })), []);

  useEffect(() => {
    if (!categoryRaw) return;
    const normalized = normalizeSector(categoryRaw);
    if (normalized && normalized !== categoryRaw) {
      const params = new URLSearchParams(searchParams);
      params.set('category', normalized);
      setSearchParams(params, { replace: true });
    }
  }, [categoryRaw, searchParams, setSearchParams]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(products.length / PRODUCTS_PER_PAGE)),
    [products.length]
  );

  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    if (page !== currentPage) {
      const params = new URLSearchParams(searchParams);
      params.set('page', String(currentPage));
      setSearchParams(params);
    }
  }, [page, currentPage, searchParams, setSearchParams]);

  const visibleProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return products.slice(start, start + PRODUCTS_PER_PAGE);
  }, [products, currentPage]);

  const goToPage = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const summaryLine = useMemo(() => {
    if (query && selectedCategory) {
      return `Resultados de artículos para "${query}" en ${sectorLabels[selectedCategory] || selectedCategory.replace(/-/g, ' ')}`;
    }
    if (query) return `Resultados de artículos para "${query}"`;
    if (selectedCategory) return `Filtrado por categoría: ${sectorLabels[selectedCategory] || selectedCategory.replace(/-/g, ' ')}`;
    return 'Catálogo de artículos activos';
  }, [query, selectedCategory]);

  const hasAny = products.length > 0;
  const showPagination = products.length > PRODUCTS_PER_PAGE;

  return (
    <div className="search-page container">
      <header className="search-header">
        <h1>Artículos</h1>
        <p className="search-summary">{summaryLine}</p>
      </header>

      <div className="search-filters" aria-label="Filtros por categoría">
        <button
          type="button"
          className={`search-filter-chip ${!selectedCategory ? 'active' : ''}`}
          onClick={() => updateCategory('')}
        >
          Todos
        </button>
        {categoryOptions.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`search-filter-chip ${selectedCategory === cat.id ? 'active' : ''}`}
            onClick={() => updateCategory(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="search-sections">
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
          <p>Prueba con otras palabras o cambia la categoría seleccionada.</p>
        </div>
      ) : (
        <div className="search-sections">
          {visibleProducts.length > 0 && (
            <section className="search-section" aria-labelledby="search-products-heading">
              <div className="search-section-head">
                <h2 id="search-products-heading" className="search-section-title">
                  Productos
                </h2>
                <span className="search-section-count">
                  {visibleProducts.length} de {products.length}
                </span>
              </div>
              <div className="products-grid">
                {visibleProducts.map((product) => (
                  <Link to={`/producto/${product.id}`} key={product.id} className="product-card">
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

          {showPagination && (
            <div className="search-pagination" aria-label="Paginación de productos">
              <button
                type="button"
                className="search-pagination-btn"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Anterior
              </button>

              <div className="search-pagination-pages">
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    className={`search-pagination-page ${pageNumber === currentPage ? 'active' : ''}`}
                    onClick={() => goToPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="search-pagination-btn"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Siguiente
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;
