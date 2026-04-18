import React, { useEffect, useRef, useState } from 'react';
import Vivus from 'vivus';
import './InitialLoader.css';

const MAX_LOADER_WAIT_MS = 2200;
const VIVUS_DURATION = 110;

function InitialLoader({ onComplete, isExiting = false }) {
  const logoRef = useRef(null);
  const vivusRef = useRef(null);
  const hasCompletedRef = useRef(false);
  const [isPageLoaded, setIsPageLoaded] = useState(document.readyState !== 'loading');
  const [isAnimationDone, setIsAnimationDone] = useState(false);

  useEffect(() => {
    if (document.readyState !== 'loading') {
      setIsPageLoaded(true);
      return undefined;
    }

    const handlePageReady = () => setIsPageLoaded(true);
    document.addEventListener('DOMContentLoaded', handlePageReady, { once: true });

    const fallbackTimer = window.setTimeout(() => {
      setIsPageLoaded(true);
    }, MAX_LOADER_WAIT_MS);

    return () => {
      document.removeEventListener('DOMContentLoaded', handlePageReady);
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    if (logoRef.current) {
      vivusRef.current = new Vivus(
        logoRef.current,
        {
          type: 'oneByOne',
          duration: VIVUS_DURATION,
          start: 'autostart',
          forceRender: true,
        },
        () => {
          setIsAnimationDone(true);
        }
      );
    }

    return () => {
      if (vivusRef.current) {
        vivusRef.current.stop();
        vivusRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isPageLoaded || !isAnimationDone || hasCompletedRef.current) {
      return;
    }

    hasCompletedRef.current = true;
    onComplete();
  }, [isPageLoaded, isAnimationDone, onComplete]);

  return (
    <section
      className={`initial-loader${isExiting ? ' initial-loader--exit' : ''}`}
      aria-label="Pantalla de carga"
    >
      <div className="initial-loader__mesh" aria-hidden="true" />
      <div className="initial-loader__grain" aria-hidden="true" />

      <div className="initial-loader__logo" aria-hidden="true">
        <svg
          ref={logoRef}
          className="initial-loader__mark"
          viewBox="0 0 992 476"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Soledad Conecta loading mark"
        >
          <path
            d="M160 226 C146 286 149 354 206 384 C272 419 380 414 462 392 C512 378 547 357 565 329 C580 306 583 274 567 256 C550 237 522 244 505 274 C487 307 487 344 513 366 C543 391 598 400 640 375 C673 355 695 321 713 284 C730 250 746 223 773 220"
            stroke="#F7DF35"
            strokeWidth="35"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>
    </section>
  );
}

export default InitialLoader;
