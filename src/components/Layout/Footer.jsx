import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquarePlus, Home, ShoppingBag, BarChart3, Shield, Store } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import soledadConectaLightLogo from '../../assets/soledad-conecta-light.webp';
import soledadConectaDarkLogo from '../../assets/soledad-conecta-dark.webp';
import './Footer.css';

const Footer = () => {
  const { theme } = useAppContext();
  const currentLogo = theme === 'dark' ? soledadConectaDarkLogo : soledadConectaLightLogo;

  return (
    <footer className="footer-container">
      <div className="container footer-content">
        {/* Top Row */}
        <div className="footer-top">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <img src={currentLogo} alt="Soledad Conecta" className="footer-logo-image" />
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