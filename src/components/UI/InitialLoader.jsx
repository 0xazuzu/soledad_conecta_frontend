import React, { useEffect } from 'react';
import scLogo from '../../assets/sc.svg';
import './InitialLoader.css';

const SPLASH_TIME_MS = 2200;

function InitialLoader({ onComplete }) {
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      onComplete();
    }, SPLASH_TIME_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [onComplete]);

  return (
    <section className="initial-loader" aria-label="Pantalla de carga">
      <div className="initial-loader__glow" aria-hidden="true" />
      <div className="initial-loader__logo" aria-hidden="true">
        <img
          src={scLogo}
          alt=""
          className="initial-loader__logo-base"
          draggable="false"
        />
        <img
          src={scLogo}
          alt=""
          className="initial-loader__logo-trace"
          draggable="false"
        />
        <span className="initial-loader__trace-line" />
      </div>
    </section>
  );
}

export default InitialLoader;
