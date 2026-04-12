import React, { useState } from 'react';
import { Mail, MapPin } from 'lucide-react';
import Button from '../components/UI/Button';
import './StaticPage.css';

const Contacto = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [feedback, setFeedback] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback('');

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setFeedback('Completa todos los campos para enviar tu mensaje.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setFeedback('Escribe un correo válido para que podamos responderte.');
      return;
    }

    const subject = encodeURIComponent(`[Soledad Conecta] ${form.subject.trim()}`);
    const body = encodeURIComponent(
      `Nombre: ${form.name.trim()}\nCorreo: ${form.email.trim()}\n\nMensaje:\n${form.message.trim()}`
    );

    window.location.href = `mailto:contacto@soledadconecta.gov.co?subject=${subject}&body=${body}`;
    setFeedback('Se abrió tu cliente de correo para completar el envío.');
  };

  return (
    <div className="static-page-container fade-in">
      <div className="static-page-header">
        <h1 className="static-page-title">Contacto</h1>
        <p className="static-page-subtitle">Ponte en contacto con nuestro equipo administrativo.</p>
      </div>
      
      <div className="static-page-content">
        <p>¿Tienes dudas sobre cómo unirte al ecosistema comercial, eres un emprendedor requiriendo asistencia técnica, o eres un ciudadano curioso sobre nuestro proyecto social?</p>
        <p>Te ofrecemos varias formas de conectar con los moderadores y directivos detrás de la iniciativa.</p>

        <form className="static-form" onSubmit={handleSubmit} style={{ marginTop: '2rem' }} noValidate>
          <div className="static-form-group">
            <label className="static-form-label" htmlFor="contact-name">Tu nombre</label>
            <input
              id="contact-name"
              className="static-form-input"
              type="text"
              placeholder="Ej: Carlos Mejía"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
            />
          </div>
          <div className="static-form-group">
            <label className="static-form-label" htmlFor="contact-email">Correo electrónico</label>
            <input
              id="contact-email"
              className="static-form-input"
              type="email"
              placeholder="carlos@ejemplo.com"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              required
            />
          </div>
          <div className="static-form-group">
            <label className="static-form-label" htmlFor="contact-subject">Motivo o asunto</label>
            <input
              id="contact-subject"
              className="static-form-input"
              type="text"
              placeholder="¿En qué podemos ayudar?"
              value={form.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              required
            />
          </div>
          <div className="static-form-group">
            <label className="static-form-label" htmlFor="contact-message">Tu mensaje</label>
            <textarea
              id="contact-message"
              className="static-form-textarea"
              placeholder="Escribe el fondo de tu requerimiento aquí..."
              value={form.message}
              onChange={(e) => handleChange('message', e.target.value)}
              required
              minLength={15}
            ></textarea>
          </div>
          {feedback ? <p className="static-form-feedback" role="status">{feedback}</p> : null}
          <Button variant="accent" type="submit" style={{ display: 'inline-block', alignSelf: 'flex-start', marginTop: '0.5rem' }}>Abrir correo y enviar</Button>
        </form>

        <div className="contact-info-block">
          <h2>Ubicación Administrativa</h2>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MapPin size={18} color="var(--accent-color)" />
            <span>Alcaldía de Soledad &bull; Departamento del Atlántico, Colombia</span>
          </p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
            <Mail size={18} color="var(--accent-color)" />
            <a href="mailto:contacto@soledadconecta.gov.co">contacto@soledadconecta.gov.co</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Contacto;
