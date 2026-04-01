import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';
import { getBusinesses } from '../services/api';
import './Search.css';

const sectorLabels = {
  fashion: 'Moda',
  'health-beauty': 'Salud y Belleza',
  food: 'Alimentos',
  services: 'Servicios',
  home: 'Hogar',
  restaurants: 'Restaurantes',
};

const BusinessDirectory = () => {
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

  return (
    <div className="search-page container">
      <header className="search-header">
        <h1>Emprendimientos</h1>
        <p className="search-summary">
          Negocios y microempresas registrados en la vitrina. Elige uno para ver sus productos y datos de contacto.
        </p>
      </header>

      {loading ? (
        <div className="search-loading">Cargando emprendimientos…</div>
      ) : list.length === 0 ? (
        <div className="search-empty">
          <h2>Aún no hay emprendimientos publicados</h2>
          <p>Vuelve pronto o explora los productos desde la vitrina.</p>
        </div>
      ) : (
        <section className="search-section" aria-labelledby="directory-heading">
          <div className="search-section-head">
            <h2 id="directory-heading" className="search-section-title">
              Todos los negocios
            </h2>
            <span className="search-section-count">{list.length}</span>
          </div>
          <div className="businesses-grid">
            {list.map((b) => (
              <Link to={`/business/${b.id}`} key={b.id} className="business-card">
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
                  {b.description && <p className="business-card-desc">{b.description}</p>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default BusinessDirectory;
