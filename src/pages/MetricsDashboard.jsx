import React, { useState, useEffect } from 'react';
import { getMetrics } from '../services/api';
import {
  Users,
  Clock,
  ShoppingBag,
  TrendingUp,
  UserCheck,
  BarChart3,
  Activity,
} from 'lucide-react';
import Skeleton from '../components/UI/Skeleton';
import './MetricsDashboard.css';

// Colores para las barras de categorías
const categoryColors = [
  '#0066cc', '#16a34a', '#ea580c', '#7c3aed', '#ca8a04', '#dc2626',
];

const MetricsDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      try {
        const data = await getMetrics();
        setMetrics(data);
      } catch (error) {
        console.error('Error cargando métricas:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="metrics-dashboard container" aria-live="polite" aria-busy="true">
        <header className="metrics-header">
          <Skeleton width="260px" height="2.2rem" style={{ marginBottom: '0.6rem' }} />
          <Skeleton width="420px" height="1rem" />
        </header>

        <div className="metrics-kpi-row">
          {[1, 2, 3, 4].map((item) => (
            <div className="metrics-kpi-card" key={item}>
              <Skeleton variant="circle" width="44px" height="44px" />
              <div style={{ flex: 1 }}>
                <Skeleton width="60%" height="1.6rem" style={{ marginBottom: '0.4rem' }} />
                <Skeleton width="80%" height="0.9rem" />
              </div>
            </div>
          ))}
        </div>

        <div className="metrics-charts-grid">
          {[1, 2].map((item) => (
            <div className="metrics-chart-panel" key={`top-${item}`}>
              <Skeleton width="200px" height="1.2rem" style={{ marginBottom: '0.5rem' }} />
              <Skeleton width="280px" height="0.9rem" style={{ marginBottom: '1.2rem' }} />
              <Skeleton height="220px" borderRadius="var(--radius-md)" />
            </div>
          ))}
        </div>

        <div className="metrics-charts-grid">
          {[1, 2].map((item) => (
            <div className="metrics-chart-panel" key={`bottom-${item}`}>
              <Skeleton width="220px" height="1.2rem" style={{ marginBottom: '0.5rem' }} />
              <Skeleton width="260px" height="0.9rem" style={{ marginBottom: '1.2rem' }} />
              <Skeleton height="220px" borderRadius="var(--radius-md)" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        No se pudieron cargar las métricas.
      </div>
    );
  }

  const businessesByCategory = Array.isArray(metrics?.businessesByCategory) && metrics.businessesByCategory.length
    ? metrics.businessesByCategory
    : [{ category: 'Sin datos', total: 0 }];

  const articlesByCategory = Array.isArray(metrics?.articlesByCategory) && metrics.articlesByCategory.length
    ? metrics.articlesByCategory
    : [{ category: 'Sin datos', total: 0 }];

  const maxBusinessCategory = Math.max(1, ...businessesByCategory.map((item) => item.total));
  const maxArticleCategory = Math.max(1, ...articlesByCategory.map((item) => item.total));

  const topBusinessCategory = businessesByCategory.reduce((prev, curr) =>
    curr.total > prev.total ? curr : prev, { category: 'Sin datos', total: 0 }
  );

  const topArticleCategory = articlesByCategory.reduce((prev, curr) =>
    curr.total > prev.total ? curr : prev, { category: 'Sin datos', total: 0 }
  );

  const mergedCategorySummary = Object.values(
    [...businessesByCategory, ...articlesByCategory].reduce((acc, item) => {
      const key = String(item.category || 'Sin datos').toLowerCase();
      if (!acc[key]) {
        acc[key] = {
          id: key,
          category: item.category || 'Sin datos',
          businesses: 0,
          articles: 0,
        };
      }

      const businessMatch = businessesByCategory.some(
        (business) => String(business.category || '').toLowerCase() === key
      );

      if (businessMatch) {
        const businessEntry = businessesByCategory.find(
          (business) => String(business.category || '').toLowerCase() === key
        );
        acc[key].businesses = Number(businessEntry?.total || 0);
      }

      const articleMatch = articlesByCategory.some(
        (article) => String(article.category || '').toLowerCase() === key
      );

      if (articleMatch) {
        const articleEntry = articlesByCategory.find(
          (article) => String(article.category || '').toLowerCase() === key
        );
        acc[key].articles = Number(articleEntry?.total || 0);
      }

      return acc;
    }, {})
  )
    .map((item) => ({
      ...item,
      total: item.businesses + item.articles,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const maxCombined = Math.max(1, ...mergedCategorySummary.map((item) => item.total));

  return (
    <div className="metrics-dashboard container">
      {/* ======= HEADER ======= */}
      <header className="metrics-header">
        <h1 className="metrics-title">Panel de Métricas</h1>
        <p className="metrics-subtitle">
          Indicadores de uso y rendimiento de la Vitrina Empresarial Digital
        </p>
      </header>

      {/* ======= KPI CARDS ======= */}
      <div className="metrics-kpi-row">
        {/* Comerciantes */}
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-icon blue">
            <Users size={22} />
          </div>
          <div className="metrics-kpi-data">
            <div className="metrics-kpi-value">
              {metrics.totalMerchants.toLocaleString('es-CO')}
            </div>
            <div className="metrics-kpi-label">Comerciantes registrados</div>
            <div className="metrics-kpi-sub">
              <UserCheck size={12} />
              {metrics.activeMerchants.toLocaleString('es-CO')} activos
            </div>
          </div>
        </div>

        {/* Negocios */}
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-icon green">
            <ShoppingBag size={22} />
          </div>
          <div className="metrics-kpi-data">
            <div className="metrics-kpi-value">
              {metrics.totalBusinesses.toLocaleString('es-CO')}
            </div>
            <div className="metrics-kpi-label">Negocios registrados</div>
            <div className="metrics-kpi-sub">
              <Activity size={12} />
              {metrics.activeBusinesses.toLocaleString('es-CO')} activos
            </div>
          </div>
        </div>

        {/* Artículos */}
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-icon purple">
            <BarChart3 size={22} />
          </div>
          <div className="metrics-kpi-data">
            <div className="metrics-kpi-value">{metrics.totalArticles.toLocaleString('es-CO')}</div>
            <div className="metrics-kpi-label">Artículos publicados</div>
            <div className="metrics-kpi-sub">
              <Activity size={12} />
              {metrics.activeArticles.toLocaleString('es-CO')} activos
            </div>
          </div>
        </div>

        {/* Tiempo promedio */}
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-icon orange">
            <Clock size={22} />
          </div>
          <div className="metrics-kpi-data">
            <div className="metrics-kpi-value">{metrics.avgSessionTime}</div>
            <div className="metrics-kpi-label">Tiempo promedio</div>
            <div className="metrics-kpi-sub">
              <TrendingUp size={12} />
              Duración de sesión
            </div>
          </div>
        </div>
      </div>

      {/* ======= MINI STATS ======= */}
      <div className="metrics-mini-row">
        <div className="metrics-mini-card">
          <div className="metrics-mini-value">
            {metrics.activeMerchants.toLocaleString('es-CO')}
          </div>
          <div className="metrics-mini-label">Comerciantes activos</div>
        </div>
        <div className="metrics-mini-card">
          <div className="metrics-mini-value">
            {metrics.activeBusinesses.toLocaleString('es-CO')}
          </div>
          <div className="metrics-mini-label">Negocios activos</div>
        </div>
        <div className="metrics-mini-card">
          <div className="metrics-mini-value" style={{ color: '#16a34a' }}>
            {topBusinessCategory.category}
          </div>
          <div className="metrics-mini-label">
            Categoría líder ({topBusinessCategory.total} negocios)
          </div>
        </div>
      </div>

      {/* ======= CHARTS ROW 1 ======= */}
      <div className="metrics-charts-grid">
        {/* Negocios por categoría - Bar Chart */}
        <div className="metrics-chart-panel">
          <h3 className="metrics-chart-title">Negocios por categoría</h3>
          <p className="metrics-chart-desc">Distribución de negocios registrados</p>
          <div className="metrics-bar-chart">
            {businessesByCategory.map((item, i) => (
              <div className="metrics-bar-item" key={i}>
                <div
                  className="metrics-bar"
                  style={{
                    height: `${(item.total / maxBusinessCategory) * 100}%`,
                    background: `linear-gradient(to top, #0066cc, #2997ff)`,
                    minHeight: '8px',
                  }}
                >
                  <span className="metrics-bar-tooltip">{item.total} negocios</span>
                </div>
                <span className="metrics-bar-label">{item.category}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Artículos por categoría - Bar Chart */}
        <div className="metrics-chart-panel">
          <h3 className="metrics-chart-title">Artículos por categoría</h3>
          <p className="metrics-chart-desc">Inventario por sector</p>
          <div className="metrics-bar-chart">
            {articlesByCategory.map((item, i) => (
              <div className="metrics-bar-item" key={i}>
                <div
                  className="metrics-bar"
                  style={{
                    height: `${(item.total / maxArticleCategory) * 100}%`,
                    background: `linear-gradient(to top, #16a34a, #4ade80)`,
                    minHeight: '8px',
                  }}
                >
                  <span className="metrics-bar-tooltip">
                    {item.total.toLocaleString('es-CO')} artículos
                  </span>
                </div>
                <span className="metrics-bar-label">{item.category}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ======= CHARTS ROW 2 ======= */}
      <div className="metrics-charts-grid">
        {/* Negocios por categoría - Horizontal Bars */}
        <div className="metrics-chart-panel">
          <h3 className="metrics-chart-title">
            <BarChart3 size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} />
            Ranking de negocios por categoría
          </h3>
          <p className="metrics-chart-desc">Categorías con mayor presencia comercial</p>
          <div className="metrics-h-bar-chart">
            {[...businessesByCategory]
              .sort((a, b) => b.total - a.total)
              .map((cat, i) => (
                <div className="metrics-h-bar-row" key={i}>
                  <span className="metrics-h-bar-name">{cat.category}</span>
                  <div className="metrics-h-bar-track">
                    <div
                      className="metrics-h-bar-fill"
                      style={{
                        width: `${(cat.total / maxBusinessCategory) * 100}%`,
                        backgroundColor: categoryColors[i % categoryColors.length],
                      }}
                    >
                      <span className="metrics-h-bar-value">{cat.total}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Resumen combinado por categoría */}
        <div className="metrics-chart-panel">
          <h3 className="metrics-chart-title">Resumen por categoría</h3>
          <p className="metrics-chart-desc">Comparativo entre negocios y artículos</p>
          <table className="metrics-top-table">
            <thead>
              <tr>
                <th style={{ width: '45px' }}>#</th>
                <th>Categoría</th>
                <th style={{ width: '85px' }}>Negocios</th>
                <th>Artículos</th>
              </tr>
            </thead>
            <tbody>
              {mergedCategorySummary.map((item, i) => {
                const rankClass =
                  i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : 'default';
                return (
                  <tr key={item.id}>
                    <td>
                      <span className={`metrics-rank ${rankClass}`}>{i + 1}</span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{item.category}</td>
                    <td>{item.businesses.toLocaleString('es-CO')}</td>
                    <td>
                      <div className="metrics-views-bar">
                        <div className="metrics-views-track">
                          <div
                            className="metrics-views-fill"
                            style={{ width: `${(item.total / maxCombined) * 100}%` }}
                          />
                        </div>
                        <span className="metrics-views-count">
                          {item.articles.toLocaleString('es-CO')}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="metrics-chart-desc" style={{ marginTop: '0.85rem' }}>
            Categoría líder en artículos: <strong>{topArticleCategory.category}</strong> ({topArticleCategory.total})
          </p>
        </div>
      </div>
    </div>
  );
};

export default MetricsDashboard;