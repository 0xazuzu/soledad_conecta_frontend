import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getAuthToken } from '../services/api';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import './Login.css';

function friendlyLoginFailureMessage(err) {
  if (!(err instanceof Error)) return 'Ocurrió un error al iniciar sesión.';
  const m = err.message;
  if (m === 'Failed to fetch' || m.includes('NetworkError')) {
    return 'No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.';
  }
  return m;
}

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, addToast } = useAppContext();
  const isAdminRole = (role) => ['administrador'].includes(role);
  const isMerchantRole = (role) => ['comerciante'].includes(role);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [errorModal, setErrorModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (getAuthToken()) {
      const next = searchParams.get('next');
      navigate(next && next.startsWith('/') ? next : '/', { replace: true });
    }
  }, [navigate, searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError('');
    setErrorModal(null);
    if (!email.trim() || !password) {
      setFieldError('Completa el correo y la contraseña.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      addToast(`¡Bienvenido de nuevo, ${user.name}!`, 'success');
      const next = searchParams.get('next');
      if (next && next.startsWith('/')) {
        navigate(next, { replace: true });
        return;
      }
      if (user.role === 'Admin') navigate('/admin', { replace: true });
      if (isAdminRole(user.role)) navigate('/administracion', { replace: true });
      else if (isMerchantRole(user.role)) navigate('/comerciante', { replace: true });
      else navigate('/', { replace: true });
    } catch (err) {
      addToast(friendlyLoginFailureMessage(err), 'error', 5000);
      setErrorModal(friendlyLoginFailureMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const closeErrorModal = () => setErrorModal(null);

  return (
    <div className="login-page container">
      <Modal
        isOpen={!!errorModal}
        onClose={closeErrorModal}
        title="Problema al entrar"
        footer={
          <Button variant="accent" onClick={closeErrorModal} style={{ width: '100%' }}>
            Entendido, volver a intentar
          </Button>
        }
      >
        <div className="login-modal-body-content">
          <div className="login-modal-error-icon" style={{ color: '#ef4444', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            <AlertCircle size={48} />
          </div>
          <p style={{ textAlign: 'center', fontWeight: 500 }}>{errorModal}</p>
        </div>
      </Modal>

      <div className="login-card">
        <div className="login-card-header">
          <div className="login-icon-wrap" aria-hidden>
            <LogIn size={28} />
          </div>
          <h1 className="login-title">Iniciar sesión</h1>
          <p className="login-subtitle">
            Accede con el correo y contraseña de tu cuenta en Soledad Conecta.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="login-field-wrap">
            <label className="login-label">Correo electrónico</label>
            <input
              type="email"
              name="email"
              autoComplete="email"
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
            />
          </div>

          <div className="login-field-wrap">
            <label className="login-label">Contraseña</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                className="login-input login-input-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {fieldError ? (
            <p className="login-error" role="alert">
              <AlertCircle size={16} /> {fieldError}
            </p>
          ) : null}

          <Button type="submit" variant="accent" className="login-submit" disabled={submitting}>
            {submitting ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>

        <p className="login-footer">
          <Link to="/">← Volver a la vitrina</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

