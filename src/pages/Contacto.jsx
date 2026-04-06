import React from 'react';
import { Mail, MapPin } from 'lucide-react';
import Button from '../components/UI/Button';
import './StaticPage.css';

const Contacto = () => {
  return (
    <div className="static-page-container fade-in">
      <div className="static-page-header">
        <h1 className="static-page-title">Contacto</h1>
        <p className="static-page-subtitle">Ponte en contacto con nuestro equipo administrativo.</p>
      </div>
      
      <div className="static-page-content">
        <p>¿Tienes dudas sobre cómo unirte al ecosistema comercial, eres un emprendedor requiriendo asistencia técnica, o eres un ciudadano curioso sobre nuestro proyecto social?</p>
        <p>Te ofrecemos varias formas de conectar con los moderadores y directivos detrás de la iniciativa.</p>

        <form className="static-form" onSubmit={(e) => e.preventDefault()} style={{ marginTop: '2rem' }}>
          <div className="static-form-group">
            <label className="static-form-label">Tu nombre</label>
            <input className="static-form-input" type="text" placeholder="Ej: Carlos Mejía" />
          </div>
          <div className="static-form-group">
            <label className="static-form-label">Correo electrónico</label>
            <input className="static-form-input" type="email" placeholder="carlos@ejemplo.com" />
          </div>
          <div className="static-form-group">
            <label className="static-form-label">Motivo u Asunto</label>
            <input className="static-form-input" type="text" placeholder="¿En qué podemos ayudar?" />
          </div>
          <div className="static-form-group">
            <label className="static-form-label">Tu mensaje</label>
            <textarea className="static-form-textarea" placeholder="Escribe el fondo de tu requerimiento aquí..."></textarea>
          </div>
          <Button variant="accent" type="button" style={{ display: 'inline-block', alignSelf: 'flex-start', marginTop: '0.5rem' }}>Enviar Mensaje Directo</Button>
        </form>

        <div className="contact-info-block">
          <h2>Ubicación Administrativa</h2>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={18} color="var(--accent-color)" />
            <span>Alcaldía de Soledad &bull; Departamento del Atlántico, Colombia</span>
          </p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
            <Mail size={18} color="var(--accent-color)" />
            <span>contacto@soledadconecta.gov.co (Simulacro)</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Contacto;
