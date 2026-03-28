import React, { useState } from 'react';
import { createPqrs } from '../services/api';
import Button from '../components/UI/Button';
import { Send, CheckCircle, MessageSquare } from 'lucide-react';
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

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;

    setSending(true);
    try {
      await createPqrs(form);
      setSubmitted(true);
    } catch (error) {
      console.error('Error enviando PQRS:', error);
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setForm({ name: '', email: '', type: 'Sugerencia', message: '' });
    setSubmitted(false);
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
              <label className="pqrs-form-label">Nombre *</label>
              <input
                className="pqrs-form-input"
                type="text"
                placeholder="Tu nombre completo"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
              />
            </div>
            <div className="pqrs-form-group">
              <label className="pqrs-form-label">Correo electrónico *</label>
              <input
                className="pqrs-form-input"
                type="email"
                placeholder="tu@correo.com"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Mensaje */}
          <div className="pqrs-form-group">
            <label className="pqrs-form-label">Mensaje *</label>
            <textarea
              className="pqrs-form-textarea"
              placeholder="Describe tu petición, queja, reclamo o sugerencia con el mayor detalle posible..."
              value={form.message}
              onChange={(e) => handleChange('message', e.target.value)}
              required
            />
          </div>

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