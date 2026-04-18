import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Store } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { formatCOP, getProducts } from '../services/api';
import Skeleton, { ProductCardSkeleton } from '../components/UI/Skeleton';
import './Search.css';

const PRODUCTS_PER_PAGE = 12;

const sectorOptions = {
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

const Productos = () => {
  const { categories } = useAppContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParamsString = searchParams.toString();
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const categoryParamRaw = searchParams.get('category') || '';
  const categoryParam = normalizeSector(categoryParamRaw);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const rows = await getProducts();
        if (cancelled) return;
        const active = (rows || [])
          .filter((p) => p.isActive !== false)
          .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'es', { sensitivity: 'base' }));
        setList(active);
      } catch (e) {
        if (!cancelled) console.error('Error cargando artículos:', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (!categoryParam) return list;
    return list.filter((p) => normalizeSector(p.category) === categoryParam);
  }, [list, categoryParam]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)),
    [filteredProducts.length]
  );

  const currentPage = Number.isFinite(pageParam) && pageParam > 0
    ? Math.min(pageParam, totalPages)
    : 1;

  useEffect(() => {
    if (!loading && pageParam > totalPages) {
      const params = new URLSearchParams(searchParamsString);
      params.set('page', String(totalPages));
      setSearchParams(params, { replace: true });
    }
  }, [loading, pageParam, totalPages, searchParamsString, setSearchParams]);

  useEffect(() => {
    if (!categoryParamRaw) return;
    const normalized = normalizeSector(categoryParamRaw);
    if (normalized && normalized !== categoryParamRaw) {
      const params = new URLSearchParams(searchParamsString);
      params.set('category', normalized);
      setSearchParams(params, { replace: true });
    }
  }, [categoryParamRaw, searchParamsString, setSearchParams]);

  const visibleProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const updateCategory = (nextCategory) => {
    const params = new URLSearchParams(searchParamsString);
    if (nextCategory) {
      params.set('category', normalizeSector(nextCategory));
    } else {
      params.delete('category');
    }
    params.delete('page');
    setSearchParams(params);
  };

  const goToPage = (nextPage) => {
    const params = new URLSearchParams(searchParamsString);
    params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const showPagination = filteredProducts.length > PRODUCTS_PER_PAGE;

  return (
    <div className="search-page container">
      <header className="search-header">
        <h1>Artículos</h1>
        <p className="search-summary">
          Catálogo de productos publicados en la vitrina. Filtra por categoría para encontrar más rápido lo que buscas.
        </p>
      </header>

      <div className="search-filters" aria-label="Filtros por categoría de artículos">
        <button
          type="button"
          className={`search-filter-chip ${!categoryParam ? 'active' : ''}`}
          onClick={() => updateCategory('')}
        >
          Todos
        </button>
        {Object.entries(sectorOptions).map(([id, name]) => (
          <button
            key={id}
            type="button"
            className={`search-filter-chip ${categoryParam === id ? 'active' : ''}`}
            onClick={() => updateCategory(id)}
          >
            {name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="search-sections" aria-live="polite" aria-busy="true">
          <section className="search-section">
            <div className="search-section-head">
              <Skeleton width="180px" height="1.8rem" />
              <Skeleton width="100px" height="1rem" />
            </div>
            <div className="products-grid">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </section>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="search-empty">
          <h2>No hay artículos para esta categoría</h2>
          <p>Prueba con otra categoría o vuelve a la vista general.</p>
        </div>
      ) : (
        <section className="search-section" aria-labelledby="productos-heading">
          <div className="search-section-head">
            <h2 id="productos-heading" className="search-section-title">
              {categoryParam ? `Artículos en ${sectorOptions[categoryParam] || categoryParam}` : 'Todos los artículos'}
            </h2>
            <span className="search-section-count">
              {visibleProducts.length} de {filteredProducts.length}
            </span>
          </div>

          <div className="products-grid">
            {visibleProducts.map((product) => (
              <Link to={`/producto/${product.id}`} key={product.id} className="product-card">
                <div className="product-image-container">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.title} className="product-image" />
                  ) : (
                    <div className="business-card-placeholder" aria-hidden>
                      <Store size={36} />
                    </div>
                  )}
                </div>
                <div className="product-content">
                  <span className="product-category">
                    {sectorOptions[normalizeSector(product.category)] || product.category || 'Artículo'}
                  </span>
                  <h3 className="product-title">{product.title}</h3>
                  <p className="business-card-desc">{product.description}</p>
                  <span className="product-price">{formatCOP(product.price)}</span>
                </div>
              </Link>
            ))}
          </div>

          {showPagination && (
            <div className="search-pagination" aria-label="Paginación de artículos">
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
        </section>
      )}
    </div>
  );
};

export default Productos;
