import React from 'react';
import { Heart } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer-container">
      <div className="container footer-content">
        <div className="footer-brand">
          <span className="footer-logo">Antigravity Market</span>
          <p className="footer-text">
            Conectando emprendedores con clientes, de manera simple y elegante.
          </p>
        </div>
        
        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; {new Date().getFullYear()} Antigravity Market. Creado con
            <Heart size={14} className="heart-icon" />
            para la comunidad.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
