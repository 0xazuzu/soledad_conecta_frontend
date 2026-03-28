import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquarePlus } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer-container">
      <div className="container footer-content">
        <div className="footer-brand">
          <span className="footer-logo">Soledad Conecta</span>
          <p className="footer-text">
            Conectando emprendedores con clientes, de manera simple y elegante.
          </p>
        </div>

        <div className="footer-links">
          <Link to="/pqrs" className="footer-pqrs-link">
            <MessageSquarePlus size={16} />
            Peticiones, Quejas, Reclamos y Sugerencias (PQRS)
          </Link>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; {new Date().getFullYear()} Soledad Conecta. Creado con
            <Heart size={14} className="heart-icon" />
            para la comunidad.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;