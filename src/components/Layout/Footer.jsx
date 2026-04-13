import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquarePlus, Home, ShoppingBag, BarChart3, Shield, Store } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer-container">
      <div className="container footer-content">
        {/* Top Row */}
        <div className="footer-top">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="footer-logo-soledad">SOLEDAD</span>
              <span className="footer-logo-conecta">CONECTA</span>
            </div>
            <p className="footer-text">
              Vitrina Empresarial Digital del municipio de Soledad. Conectando emprendedores con clientes de manera simple y directa.
            </p>
            <Link to="/pqrs" className="footer-pqrs-link">
              <MessageSquarePlus size={15} />
              PQRS
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="footer-links-col">
            <span className="footer-links-title">Navegación</span>
            <Link to="/" className="footer-link"><Home size={14} /> Vitrina</Link>
            <Link to="/emprendimientos" className="footer-link"><Store size={14} /> Emprendimientos</Link>
            <Link to="/buscar" className="footer-link"><ShoppingBag size={14} /> Buscar productos</Link>
          </div>

          {/* External Links */}
          <div className="footer-links-col">
            <span className="footer-links-title">Enlaces</span>
            <Link to="/seguridad" className="footer-link">Seguridad</Link>
            <Link to="/privacidad" className="footer-link">Aviso de Privacidad</Link>
            <Link to="/terminos" className="footer-link">Términos</Link>
            <Link to="/contacto" className="footer-link">Contacto</Link>
            <Link to="/servicio" className="footer-link">Servicio</Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; {new Date().getFullYear()} Soledad Conecta. Hecho con
            <Heart size={12} className="footer-heart" fill="currentColor" />
            por <a href="https://lepravda.net" target="_blank" rel="noopener noreferrer">LePravda Group</a> para la comunidad.
          </p>
          <span className="footer-alcaldia">
            Alcaldía de Soledad &bull; Atlántico, Colombia
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;