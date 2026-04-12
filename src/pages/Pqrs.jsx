import React, { useState } from 'react';
import { createPqrs } from '../services/api';
import Button from '../components/UI/Button';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';
import './Pqrs.css';

const pqrsTypes = ['Petición', 'Queja', 'Reclamo', 'Sugerencia'];

const Pqrs = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    type: 'Sugerencia',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Completa todos los campos obligatorios para enviar tu solicitud.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    if (form.message.trim().length < 15) {
      setError('Tu mensaje debe tener al menos 15 caracteres para poder ayudarte mejor.');
      return;
    }

    setSending(true);
    try {
      await createPqrs(form);
      setSubmitted(true);
    } catch (error) {
      console.error('Error enviando PQRS:', error);
      setError('No se pudo enviar tu solicitud en este momento. Intenta nuevamente.');
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setForm({ name: '', email: '', type: 'Sugerencia', message: '' });
    setSubmitted(false);
    setError('');
  };

  // Pantalla de éxito
  if (submitted) {
    return (
      <div className="pqrs-page">
        <div className="pqrs-success">
          <CheckCircle size={56} />
          <h2>¡Mensaje enviado!</h2>
          <p>
            Tu {form.type.toLowerCase()} ha sido registrada correctamente.
            Nos pondremos en contacto contigo al correo proporcionado.
          </p>
          <Button variant="accent" onClick={handleReset}>
            Enviar otro mensaje
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pqrs-page">
      {/* Header */}
      <header className="pqrs-header">
        <h1 className="pqrs-title">PQRS</h1>
        <p className="pqrs-subtitle">
          ¿Tienes una petición, queja, reclamo o sugerencia? Escríbenos y te responderemos lo antes posible.
        </p>
      </header>

      {/* Form */}
      <div className="pqrs-form-card">
        <form onSubmit={handleSubmit}>
          {/* Tipo de PQRS */}
          <div className="pqrs-form-group">
            <label className="pqrs-form-label">Tipo de solicitud *</label>
            <div className="pqrs-type-selector">
              {pqrsTypes.map(type => (
                <button
                  key={type}
                  type="button"
                  className={`pqrs-type-pill ${form.type === type ? 'active' : ''}`}
                  onClick={() => handleChange('type', type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Nombre + Email */}
          <div className="pqrs-form-row">
            <div className="pqrs-form-group">
              <label className="pqrs-form-label" htmlFor="pqrs-name">Nombre *</label>
              <input
                id="pqrs-name"
                className="pqrs-form-input"
                type="text"
                placeholder="Tu nombre completo"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
                aria-invalid={error ? 'true' : 'false'}
              />
            </div>
            <div className="pqrs-form-group">
              <label className="pqrs-form-label" htmlFor="pqrs-email">Correo electrónico *</label>
              <input
                id="pqrs-email"
                className="pqrs-form-input"
                type="email"
                placeholder="tu@correo.com"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
                aria-invalid={error ? 'true' : 'false'}
              />
            </div>
          </div>

          {/* Mensaje */}
          <div className="pqrs-form-group">
            <label className="pqrs-form-label" htmlFor="pqrs-message">Mensaje *</label>
            <textarea
              id="pqrs-message"
              className="pqrs-form-textarea"
              placeholder="Describe tu petición, queja, reclamo o sugerencia con el mayor detalle posible..."
              value={form.message}
              onChange={(e) => handleChange('message', e.target.value)}
              required
              minLength={15}
              maxLength={800}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby="pqrs-message-help"
            />
            <p id="pqrs-message-help" className="pqrs-form-help">
              {form.message.trim().length}/800 caracteres
            </p>
          </div>

          {error ? (
            <p className="pqrs-form-error" role="alert" aria-live="polite">
              <AlertCircle size={16} /> {error}
            </p>
          ) : null}

          {/* Submit */}
          <div className="pqrs-form-actions">
            <Button variant="accent" type="submit" disabled={sending}>
              <Send size={16} />
              {sending ? 'Enviando...' : 'Enviar mensaje'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Pqrs;