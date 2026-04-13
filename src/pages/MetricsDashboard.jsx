import React, { useState, useEffect } from 'react';
import { getMetrics } from '../services/api';
import {
  Users,
  Eye,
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

  // Cálculos
  const dailyVisitors = Array.isArray(metrics?.visitors?.daily) && metrics.visitors.daily.length
    ? metrics.visitors.daily
    : [{ day: 'N/D', count: 0 }];
  const monthlyVisitors = Array.isArray(metrics?.monthlyVisitors) && metrics.monthlyVisitors.length
    ? metrics.monthlyVisitors
    : [{ month: 'N/D', count: 0 }];
  const entrepreneursByCategory = Array.isArray(metrics?.entrepreneursByCategory) && metrics.entrepreneursByCategory.length
    ? metrics.entrepreneursByCategory
    : [{ category: 'Sin datos', count: 0 }];
  const topProducts = Array.isArray(metrics?.topProducts) && metrics.topProducts.length
    ? metrics.topProducts
    : [{ id: 'na', title: 'Sin datos', views: 0, category: '-' }];

  const maxDaily = Math.max(1, ...dailyVisitors.map((d) => d.count));
  const maxMonthly = Math.max(1, ...monthlyVisitors.map((m) => m.count));
  const maxCategoryCount = Math.max(1, ...entrepreneursByCategory.map((c) => c.count));
  const maxViews = Math.max(1, ...topProducts.map((p) => p.views));

  // Categoría con mayor número de emprendimientos
  const topCategory = entrepreneursByCategory.reduce((prev, curr) =>
    curr.count > prev.count ? curr : prev
  );

  const totalEntrepreneursByCategory = entrepreneursByCategory.reduce(
    (sum, c) => sum + c.count, 0
  );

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
        {/* Visitantes totales */}
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-icon blue">
            <Eye size={22} />
          </div>
          <div className="metrics-kpi-data">
            <div className="metrics-kpi-value">
              {metrics.visitors.total.toLocaleString('es-CO')}
            </div>
            <div className="metrics-kpi-label">Visitantes totales</div>
            <div className="metrics-kpi-sub">
              <span className="up">+{metrics.visitors.today}</span> hoy
            </div>
          </div>
        </div>

        {/* Emprendedores registrados */}
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-icon green">
            <Users size={22} />
          </div>
          <div className="metrics-kpi-data">
            <div className="metrics-kpi-value">
              {totalEntrepreneursByCategory}
            </div>
            <div className="metrics-kpi-label">Emprendedores registrados</div>
            <div className="metrics-kpi-sub">
              <UserCheck size={12} />
              {metrics.registeredEntrepreneurs.active} activos
            </div>
          </div>
        </div>

        {/* Productos publicados */}
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-icon purple">
            <ShoppingBag size={22} />
          </div>
          <div className="metrics-kpi-data">
            <div className="metrics-kpi-value">{metrics.totalProducts}</div>
            <div className="metrics-kpi-label">Productos publicados</div>
            <div className="metrics-kpi-sub">
              <Activity size={12} />
              En la plataforma
            </div>
          </div>
        </div>

        {/* Tiempo promedio */}
        <div className="metrics-kpi-card">
          <div className="metrics-kpi-icon orange">
            <Clock size={22} />
          </div>
          <div className="metrics-kpi-data">
            <div className="metrics-kpi-value">{metrics.avgTimeOnPlatform}</div>
            <div className="metrics-kpi-label">Tiempo promedio</div>
            <div className="metrics-kpi-sub">
              <TrendingUp size={12} />
              Permanencia en plataforma
            </div>
          </div>
        </div>
      </div>

      {/* ======= MINI STATS ======= */}
      <div className="metrics-mini-row">
        <div className="metrics-mini-card">
          <div className="metrics-mini-value">
            {metrics.visitors.thisWeek.toLocaleString('es-CO')}
          </div>
          <div className="metrics-mini-label">Visitantes esta semana</div>
        </div>
        <div className="metrics-mini-card">
          <div className="metrics-mini-value">
            {metrics.visitors.thisMonth.toLocaleString('es-CO')}
          </div>
          <div className="metrics-mini-label">Visitantes este mes</div>
        </div>
        <div className="metrics-mini-card">
          <div className="metrics-mini-value" style={{ color: '#16a34a' }}>
            {topCategory.category}
          </div>
          <div className="metrics-mini-label">
            Categoría líder ({topCategory.count} emprendimientos)
          </div>
        </div>
      </div>

      {/* ======= CHARTS ROW 1 ======= */}
      <div className="metrics-charts-grid">
        {/* Visitantes diarios - Bar Chart */}
        <div className="metrics-chart-panel">
          <h3 className="metrics-chart-title">Visitantes por día</h3>
          <p className="metrics-chart-desc">Tráfico de la última semana</p>
          <div className="metrics-bar-chart">
            {dailyVisitors.map((day, i) => (
              <div className="metrics-bar-item" key={i}>
                <div
                  className="metrics-bar"
                  style={{
                    height: `${(day.count / maxDaily) * 100}%`,
                    background: `linear-gradient(to top, #0066cc, #2997ff)`,
                    minHeight: '8px',
                  }}
                >
                  <span className="metrics-bar-tooltip">{day.count} visitas</span>
                </div>
                <span className="metrics-bar-label">{day.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Visitantes mensuales - Bar Chart */}
        <div className="metrics-chart-panel">
          <h3 className="metrics-chart-title">Tendencia mensual</h3>
          <p className="metrics-chart-desc">Visitantes por mes</p>
          <div className="metrics-bar-chart">
            {monthlyVisitors.map((month, i) => (
              <div className="metrics-bar-item" key={i}>
                <div
                  className="metrics-bar"
                  style={{
                    height: `${(month.count / maxMonthly) * 100}%`,
                    background: `linear-gradient(to top, #16a34a, #4ade80)`,
                    minHeight: '8px',
                  }}
                >
                  <span className="metrics-bar-tooltip">
                    {month.count.toLocaleString('es-CO')} visitas
                  </span>
                </div>
                <span className="metrics-bar-label">{month.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ======= CHARTS ROW 2 ======= */}
      <div className="metrics-charts-grid">
        {/* Emprendedores por categoría - Horizontal Bars */}
        <div className="metrics-chart-panel">
          <h3 className="metrics-chart-title">
            <BarChart3 size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} />
            Emprendedores por categoría
          </h3>
          <p className="metrics-chart-desc">Distribución de emprendimientos registrados</p>
          <div className="metrics-h-bar-chart">
            {entrepreneursByCategory
              .sort((a, b) => b.count - a.count)
              .map((cat, i) => (
                <div className="metrics-h-bar-row" key={i}>
                  <span className="metrics-h-bar-name">{cat.category}</span>
                  <div className="metrics-h-bar-track">
                    <div
                      className="metrics-h-bar-fill"
                      style={{
                        width: `${(cat.count / maxCategoryCount) * 100}%`,
                        backgroundColor: categoryColors[i % categoryColors.length],
                      }}
                    >
                      <span className="metrics-h-bar-value">{cat.count}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Productos más consultados - Table */}
        <div className="metrics-chart-panel">
          <h3 className="metrics-chart-title">Productos más consultados</h3>
          <p className="metrics-chart-desc">Top 5 por número de visitas</p>
          <table className="metrics-top-table">
            <thead>
              <tr>
                <th style={{ width: '45px' }}>#</th>
                <th>Producto</th>
                <th style={{ width: '55px' }}>Cat.</th>
                <th>Visitas</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product, i) => {
                const rankClass =
                  i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : 'default';
                return (
                  <tr key={product.id}>
                    <td>
                      <span className={`metrics-rank ${rankClass}`}>{i + 1}</span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{product.title}</td>
                    <td>
                      <span className="metrics-category-badge">{product.category}</span>
                    </td>
                    <td>
                      <div className="metrics-views-bar">
                        <div className="metrics-views-track">
                          <div
                            className="metrics-views-fill"
                            style={{ width: `${(product.views / maxViews) * 100}%` }}
                          />
                        </div>
                        <span className="metrics-views-count">
                          {product.views.toLocaleString('es-CO')}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MetricsDashboard;