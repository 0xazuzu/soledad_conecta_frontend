import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import { grantAnalyticsConsent, denyAnalyticsConsent } from '../../services/analytics';
import './CookieBanner.css';

const CookieBanner = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('soledad-cookie-consent');
    if (!consent) {
      // Delay showing the banner slightly for better UX
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    } else if (consent === 'accepted') {
      // If already accepted, notify Tag Manager (in case it wasn't captured on page load)
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'cookie_consent_granted' });
      grantAnalyticsConsent();
    } else {
      denyAnalyticsConsent();
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('soledad-cookie-consent', 'accepted');
    setIsVisible(false);
    
    // Notify DataLayer / GTM that consent is granted
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'cookie_consent_granted' });
    grantAnalyticsConsent();
  };

  const handleReject = () => {
    // We store 'rejected' to not show banner again
    localStorage.setItem('soledad-cookie-consent', 'rejected');
    setIsVisible(false);
    denyAnalyticsConsent();
  };

  if (!isVisible) return null;

  return (
    <div className="cookie-banner-overlay slide-up">
      <div className="cookie-banner-content container">
        <div className="cookie-banner-text">
          <h3>Utilizamos cookies para mejorar la experiencia</h3>
          <p>
            Soledad Conecta utiliza cookies propias y de terceros, así como tecnologías analíticas (Google Tag Manager), 
            para recopilar datos de tráfico anonimizados, brindarte un correcto funcionamiento de la vitrina comercial y analizar cómo interactúas con nuestro portal. 
            Puedes aceptar su uso o rechazarlas. Para más información lee nuestro <Link to="/privacidad" className="cookie-banner-link">Aviso de Privacidad</Link>.
          </p>
        </div>
        <div className="cookie-banner-actions">
          <Button variant="secondary" onClick={handleReject}>
            Rechazar analíticas
          </Button>
          <Button variant="primary" onClick={handleAccept}>
            Aceptar cookies
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
