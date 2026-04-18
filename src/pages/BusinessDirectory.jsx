import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Store } from 'lucide-react';
import { getBusinesses } from '../services/api';
import Skeleton, { BusinessCardSkeleton } from '../components/UI/Skeleton';
import './Search.css';

const BUSINESSES_PER_PAGE = 12;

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

const BusinessDirectory = () => {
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
        const rows = await getBusinesses();
        if (cancelled) return;
        const active = rows.filter((b) => b.isActive !== false);
        active.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'es', { sensitivity: 'base' }));
        setList(active);
      } catch (e) {
        if (!cancelled) console.error('Error cargando emprendimientos:', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredBusinesses = useMemo(() => {
    if (!categoryParam) return list;
    return list.filter((b) => normalizeSector(b.sector) === categoryParam);
  }, [list, categoryParam]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredBusinesses.length / BUSINESSES_PER_PAGE)),
    [filteredBusinesses.length]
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

  const visibleBusinesses = useMemo(() => {
    const start = (currentPage - 1) * BUSINESSES_PER_PAGE;
    return filteredBusinesses.slice(start, start + BUSINESSES_PER_PAGE);
  }, [filteredBusinesses, currentPage]);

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

  const showPagination = filteredBusinesses.length > BUSINESSES_PER_PAGE;

  return (
    <div className="search-page container">
      <header className="search-header">
        <h1>Emprendimientos</h1>
        <p className="search-summary">
          Negocios y microempresas registrados en la vitrina. Elige uno para ver sus productos y datos de contacto.
        </p>
      </header>

      <div className="search-filters" aria-label="Filtros por categoría de emprendimiento">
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
              <Skeleton width="220px" height="1.8rem" />
              <Skeleton width="100px" height="1rem" />
            </div>
            <div className="businesses-grid">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <BusinessCardSkeleton key={i} />
              ))}
            </div>
          </section>
        </div>
      ) : filteredBusinesses.length === 0 ? (
        <div className="search-empty">
          <h2>No hay emprendimientos para esta categoría</h2>
          <p>Prueba con otra categoría o vuelve a la vista general.</p>
        </div>
      ) : (
        <section className="search-section" aria-labelledby="directory-heading">
          <div className="search-section-head">
            <h2 id="directory-heading" className="search-section-title">
              {categoryParam ? `Emprendimientos en ${sectorOptions[categoryParam] || categoryParam}` : 'Todos los negocios'}
            </h2>
            <span className="search-section-count">{visibleBusinesses.length} de {filteredBusinesses.length}</span>
          </div>
          <div className="businesses-grid">
            {visibleBusinesses.map((b) => (
              <Link to={`/negocio/${b.id}`} key={b.id} className="business-card">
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
                    {sectorOptions[normalizeSector(b.sector)] || b.sector || 'Emprendimiento'}
                  </span>
                  <h3 className="business-card-name">{b.name}</h3>
                  {b.description && <p className="business-card-desc">{b.description}</p>}
                </div>
              </Link>
            ))}
          </div>

          {showPagination && (
            <div className="search-pagination" aria-label="Paginación de emprendimientos">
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

export default BusinessDirectory;
