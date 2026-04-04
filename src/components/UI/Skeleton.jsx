import React from 'react';
import './Skeleton.css';

const Skeleton = ({ 
  width, 
  height, 
  borderRadius = 'var(--radius-sm)', 
  className = '', 
  variant = 'rect',
  style = {}
}) => {
  const customStyle = {
    width: width || (variant === 'circle' ? '40px' : '100%'),
    height: height || (variant === 'circle' ? '40px' : '20px'),
    borderRadius: variant === 'circle' ? '50%' : borderRadius,
    ...style,
  };

  return (
    <div 
      className={`skeleton-loader ${variant} ${className}`} 
      style={customStyle} 
      aria-hidden="true" 
    />
  );
};

export const ProductCardSkeleton = () => (
  <div className="skeleton-card" style={{ 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '1rem',
    background: 'var(--bg-secondary)',
    padding: '1rem',
    borderRadius: 'var(--radius-lg)',
    height: '100%'
  }}>
    <Skeleton height="180px" borderRadius="var(--radius-md)" />
    <Skeleton width="60%" height="1.2rem" />
    <Skeleton width="90%" height="2.5rem" />
    <Skeleton width="40%" height="1.5rem" />
  </div>
);

export const BusinessCardSkeleton = () => (
  <div className="skeleton-business-card" style={{ 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '0.8rem',
    background: 'var(--bg-secondary)',
    padding: '1rem',
    borderRadius: 'var(--radius-lg)'
  }}>
    <Skeleton height="150px" borderRadius="var(--radius-md)" />
    <Skeleton width="30%" height="0.8rem" />
    <Skeleton width="80%" height="1.2rem" />
    <Skeleton width="100%" height="2.5rem" />
  </div>
);

export const ProductScrollSkeleton = () => (
  <div style={{ display: 'flex', gap: '1rem', overflow: 'hidden', padding: '1rem 0' }}>
    {[1, 2, 3, 4, 5].map(i => (
      <div key={i} style={{ minWidth: '180px', flex: '0 0 180px' }}>
        <Skeleton height="160px" borderRadius="var(--radius-md)" style={{ marginBottom: '0.8rem' }} />
        <Skeleton width="80%" height="1rem" style={{ marginBottom: '0.4rem' }} />
        <Skeleton width="50%" height="0.8rem" />
      </div>
    ))}
  </div>
);

export const ProductDetailsSkeleton = () => (
  <div className="container pd-page">
    <div className="pd-breadcrumb">
      <Skeleton width="150px" height="1.2rem" />
    </div>
    <div className="pd-card">
      <div className="pd-image-side">
        <Skeleton height="100%" borderRadius="var(--radius-lg)" />
      </div>
      <div className="pd-details-side">
        <div className="pd-meta-row">
          <Skeleton width="120px" height="1rem" />
        </div>
        <Skeleton width="90%" height="2.5rem" style={{ margin: '1rem 0' }} />
        <Skeleton width="40%" height="1.2rem" style={{ marginBottom: '2rem' }} />
        <Skeleton width="60%" height="3rem" style={{ marginBottom: '2rem' }} />
        <Skeleton width="100%" height="3.5rem" borderRadius="var(--radius-md)" />
      </div>
    </div>
    <div className="pd-description" style={{ marginTop: '2rem' }}>
      <Skeleton width="300px" height="2rem" style={{ marginBottom: '1.5rem' }} />
      <Skeleton width="100%" height="1rem" style={{ marginBottom: '0.8rem' }} />
      <Skeleton width="100%" height="1rem" style={{ marginBottom: '0.8rem' }} />
      <Skeleton width="80%" height="1rem" />
    </div>
  </div>
);

export const BusinessProfileSkeleton = () => (
  <div className="biz-profile container">
    <div style={{ marginBottom: '1rem' }}>
      <Skeleton width="150px" height="1.2rem" />
    </div>
    <div className="biz-hero">
      <div className="biz-hero-banner" />
      <div className="biz-hero-content">
        <Skeleton variant="circle" width="120px" height="120px" className="biz-hero-avatar" />
        <div className="biz-hero-info">
          <Skeleton width="250px" height="2.5rem" style={{ marginBottom: '0.5rem' }} />
          <Skeleton width="150px" height="1.2rem" />
        </div>
      </div>
    </div>
    <div className="biz-layout" style={{ marginTop: '2rem' }}>
      <aside className="biz-sidebar">
        <div className="biz-sidebar-card">
          <Skeleton width="150px" height="1.5rem" style={{ marginBottom: '1rem' }} />
          <Skeleton width="100%" height="4rem" />
        </div>
        <div className="biz-sidebar-card">
          <Skeleton width="100px" height="1.5rem" style={{ marginBottom: '1rem' }} />
          <Skeleton width="100%" height="6rem" />
        </div>
      </aside>
      <div className="biz-main">
        <div className="biz-products-header">
          <Skeleton width="200px" height="2rem" />
        </div>
        <div className="biz-products-grid" style={{ marginTop: '1.5rem' }}>
          {[1, 2, 3, 4].map(i => <ProductCardSkeleton key={i} />)}
        </div>
      </div>
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="entre-dashboard container">
    <div className="entre-overview">
      <div className="entre-business-card">
        <Skeleton variant="circle" width="64px" height="64px" />
        <div className="entre-business-info">
          <Skeleton width="200px" height="2rem" style={{ marginBottom: '0.5rem' }} />
          <Skeleton width="120px" height="1.2rem" />
        </div>
      </div>
      <div className="entre-stats-row">
        {[1, 2, 3].map(i => (
          <div key={i} className="entre-stat-card">
            <Skeleton width="40px" height="2rem" style={{ margin: '0 auto 0.5rem' }} />
            <Skeleton width="60px" height="1rem" style={{ margin: '0 auto' }} />
          </div>
        ))}
      </div>
    </div>
    <div className="entre-tabs" style={{ marginTop: '2rem' }}>
      <Skeleton width="150px" height="3rem" borderRadius="var(--radius-md)" />
      <Skeleton width="150px" height="3rem" borderRadius="var(--radius-md)" />
    </div>
    <div style={{ marginTop: '2rem' }}>
      <div className="entre-products-toolbar">
        <Skeleton width="300px" height="2.5rem" />
        <Skeleton width="150px" height="2.5rem" />
      </div>
      <div className="entre-products-grid" style={{ marginTop: '2rem' }}>
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="entre-product-card">
            <div className="entre-product-card-top">
              <Skeleton width="80px" height="80px" borderRadius="var(--radius-md)" />
              <div className="entre-product-info">
                <Skeleton width="70%" height="1.2rem" style={{ marginBottom: '0.5rem' }} />
                <Skeleton width="90%" height="1rem" />
              </div>
            </div>
            <div className="entre-product-card-actions">
              <Skeleton width="100%" height="2rem" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default Skeleton;
