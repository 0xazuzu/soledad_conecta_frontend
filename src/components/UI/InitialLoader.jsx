import React, { useEffect, useRef, useState } from 'react';
import Vivus from 'vivus';
import './InitialLoader.css';

function InitialLoader({ onComplete, isExiting = false }) {
  const logoRef = useRef(null);
  const vivusRef = useRef(null);
  const hasCompletedRef = useRef(false);
  const [isPageLoaded, setIsPageLoaded] = useState(document.readyState === 'complete');
  const [isAnimationDone, setIsAnimationDone] = useState(false);

  useEffect(() => {
    if (document.readyState === 'complete') {
      setIsPageLoaded(true);
      return undefined;
    }

    const handleLoad = () => setIsPageLoaded(true);
    window.addEventListener('load', handleLoad, { once: true });

    return () => {
      window.removeEventListener('load', handleLoad);
    };
  }, []);

  useEffect(() => {
    if (logoRef.current) {
      vivusRef.current = new Vivus(
        logoRef.current,
        {
          type: 'oneByOne',
          duration: 600,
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
