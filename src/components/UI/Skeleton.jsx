import React from 'react';
import './Skeleton.css';

const Skeleton = ({ width, height, borderRadius = 'var(--radius-sm)', className = '' }) => {
  const style = {
    width: width || '100%',
    height: height || '20px',
    borderRadius: borderRadius,
  };

  return <div className={`skeleton-loader ${className}`} style={style} aria-hidden="true" />;
};

export default Skeleton;
