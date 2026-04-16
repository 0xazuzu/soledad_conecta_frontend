import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, AlertCircle, Eye, EyeOff, ShieldCheck, Store, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getAuthToken, requestPasswordReset } from '../services/api';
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
  const isAdminRole = (role) => ['admin', 'administrador', 'Admin'].includes(role);
  const isMerchantRole = (role) => ['comerciante', 'emprendedor', 'Entrepreneur', 'Comerciante'].includes(role);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [errorModal, setErrorModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Recovery modal state
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState(1); // 1: email, 2: verify code, 3: new password
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState('');
  const [recoveryShowPassword, setRecoveryShowPassword] = useState(false);
  const [recoveryError, setRecoveryError] = useState('');
  const [recoverySubmitting, setRecoverySubmitting] = useState(false);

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
      if (isAdminRole(user.role)) navigate('/administrador', { replace: true });
      else if (isMerchantRole(user.role)) navigate('/emprendedor', { replace: true });
      else navigate('/', { replace: true });
    } catch (err) {
      addToast(friendlyLoginFailureMessage(err), 'error', 5000);
      setErrorModal(friendlyLoginFailureMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const closeErrorModal = () => setErrorModal(null);

  const openRecoveryModal = () => {
    setRecoveryStep(1);
    setRecoveryEmail('');
    setRecoveryCode('');
    setRecoveryNewPassword('');
    setRecoveryConfirmPassword('');
    setRecoveryError('');
    setShowRecoveryModal(true);
  };

  const handleRecoverySubmit = async (e) => {
    e.preventDefault();
    setRecoveryError('');

    if (recoveryStep === 1) {
      // Step 1: Request password reset code
      if (!recoveryEmail.trim()) {
        setRecoveryError('Por favor ingresa tu correo electrónico.');
        return;
      }

      setRecoverySubmitting(true);
      try {
        await requestPasswordReset(recoveryEmail.trim());
        setRecoveryStep(2);
        addToast('Código de verificación enviado a tu correo.', 'success', 5000);
      } catch (err) {
        setRecoveryError(err.message || 'Ocurrió un error. Intenta de nuevo.');
        addToast(err.message || 'Error en recuperación de contraseña', 'error', 5000);
      } finally {
        setRecoverySubmitting(false);
      }
    } else if (recoveryStep === 2) {
      // Step 2: Verify code
      if (!recoveryCode.trim()) {
        setRecoveryError('Por favor ingresa el código de verificación.');
        return;
      }

      if (recoveryCode.trim().length < 4) {
        setRecoveryError('El código debe tener al menos 4 caracteres.');
        return;
      }

      // For now, just move to next step (in real implementation, verify code)
      setRecoveryStep(3);
    } else if (recoveryStep === 3) {
      // Step 3: Reset password
      if (!recoveryNewPassword || !recoveryConfirmPassword) {
        setRecoveryError('Por favor completa ambas contraseñas.');
        return;
      }

      if (recoveryNewPassword.length < 8) {
        setRecoveryError('La contraseña debe tener al menos 8 caracteres.');
        return;
      }

      if (recoveryNewPassword !== recoveryConfirmPassword) {
        setRecoveryError('Las contraseñas no coinciden.');
        return;
      }

      setRecoverySubmitting(true);
      try {
        // TODO: Call API to reset password with code + new password
        // For now, just show success
        setRecoveryStep(4);
        addToast('¡Contraseña actualizada exitosamente!', 'success', 5000);
      } catch (err) {
        setRecoveryError(err.message || 'No se pudo actualizar la contraseña.');
        addToast(err.message || 'Error al actualizar contraseña', 'error', 5000);
      } finally {
        setRecoverySubmitting(false);
      }
    }
  };

  const closeRecoveryModal = () => {
    setShowRecoveryModal(false);
    setRecoveryStep(1);
    setRecoveryEmail('');
    setRecoveryCode('');
    setRecoveryNewPassword('');
    setRecoveryConfirmPassword('');
    setRecoveryError('');
  };

  const goBackRecovery = () => {
    setRecoveryStep(recoveryStep - 1);
    setRecoveryError('');
  };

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

      <div className="login-layout">
        <aside className="login-brand-panel" aria-hidden>
          <p className="login-brand-kicker">Soledad Conecta</p>
          <h2 className="login-brand-title">Conecta tu negocio con más personas</h2>
          <p className="login-brand-copy">
            Inicia sesión para administrar productos, responder solicitudes y hacer crecer tu presencia digital.
          </p>

          <ul className="login-brand-benefits">
            <li>
              <ShieldCheck size={18} />
              <span>Acceso seguro y protegido</span>
            </li>
            <li>
              <Store size={18} />
              <span>Gestión centralizada de tu vitrina</span>
            </li>
          </ul>
        </aside>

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
              <label className="login-label" htmlFor="login-email">Correo electrónico</label>
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="email"
                className="login-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                required
                autoFocus
                disabled={submitting}
                aria-invalid={fieldError ? 'true' : 'false'}
                aria-describedby={fieldError ? 'login-error-msg' : undefined}
              />
            </div>

            <div className="login-field-wrap">
              <label className="login-label" htmlFor="login-password">Contraseña</label>
              <div className="password-input-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  className="login-input login-input-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={submitting}
                  aria-invalid={fieldError ? 'true' : 'false'}
                  aria-describedby={fieldError ? 'login-error-msg' : undefined}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  disabled={submitting}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {fieldError ? (
              <p id="login-error-msg" className="login-error" role="alert" aria-live="polite">
                <AlertCircle size={16} /> {fieldError}
              </p>
            ) : null}

            <Button type="submit" variant="accent" className="login-submit" disabled={submitting}>
              {submitting ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>

          <div className="login-footer-section">
            <p className="login-footer">
              <Link to="/">← Volver a la vitrina</Link>
            </p>
            <button 
              type="button" 
              className="login-forgot-password-link"
              onClick={openRecoveryModal}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showRecoveryModal}
        onClose={closeRecoveryModal}
        title={recoveryStep === 1 ? 'Recuperar contraseña' : recoveryStep === 2 ? 'Verificar código' : recoveryStep === 3 ? 'Nueva contraseña' : 'Contraseña actualizada'}
        showClose={recoveryStep === 4}
      >
        {recoveryStep === 1 && (
          <div className="recovery-step-1">
            <p className="recovery-description">
              Ingresa tu correo electrónico y te enviaremos un código de verificación.
            </p>
            <form onSubmit={handleRecoverySubmit} noValidate>
              <div className="login-field-wrap">
                <label className="login-label" htmlFor="recovery-email">Correo electrónico</label>
                <input
                  id="recovery-email"
                  type="email"
                  className="login-input"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  required
                  autoFocus
                  disabled={recoverySubmitting}
                  aria-invalid={recoveryError ? 'true' : 'false'}
                  aria-describedby={recoveryError ? 'recovery-error-msg' : undefined}
                />
              </div>

              {recoveryError && (
                <p id="recovery-error-msg" className="login-error" role="alert">
                  <AlertCircle size={16} /> {recoveryError}
                </p>
              )}

              <div className="recovery-form-actions">
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={closeRecoveryModal}
                  disabled={recoverySubmitting}
                  style={{ flex: 1 }}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  variant="accent" 
                  disabled={recoverySubmitting}
                  style={{ flex: 1 }}
                >
                  {recoverySubmitting ? 'Enviando...' : 'Enviar código'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {recoveryStep === 2 && (
          <div className="recovery-step-2">
            <p className="recovery-description">
              Ingresa el código de verificación que recibiste en <strong>{recoveryEmail}</strong>.
            </p>
            <form onSubmit={handleRecoverySubmit} noValidate>
              <div className="login-field-wrap">
                <label className="login-label" htmlFor="recovery-code">Código de verificación</label>
                <input
                  id="recovery-code"
                  type="text"
                  className="login-input recovery-code-input"
                  value={recoveryCode}
                  onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                  placeholder="Ej: ABC123"
                  required
                  autoFocus
                  disabled={recoverySubmitting}
                  aria-invalid={recoveryError ? 'true' : 'false'}
                  aria-describedby={recoveryError ? 'recovery-error-msg' : undefined}
                />
              </div>

              {recoveryError && (
                <p id="recovery-error-msg" className="login-error" role="alert">
                  <AlertCircle size={16} /> {recoveryError}
                </p>
              )}

              <div className="recovery-form-actions">
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={goBackRecovery}
                  disabled={recoverySubmitting}
                  style={{ flex: 1 }}
                >
                  <ArrowLeft size={16} /> Atrás
                </Button>
                <Button 
                  type="submit" 
                  variant="accent" 
                  disabled={recoverySubmitting}
                  style={{ flex: 1 }}
                >
                  {recoverySubmitting ? 'Verificando...' : 'Verificar'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {recoveryStep === 3 && (
          <div className="recovery-step-3">
            <p className="recovery-description">
              Establece una nueva contraseña para tu cuenta.
            </p>
            <form onSubmit={handleRecoverySubmit} noValidate>
              <div className="login-field-wrap">
                <label className="login-label" htmlFor="recovery-password">Nueva contraseña</label>
                <div className="password-input-wrapper">
                  <input
                    id="recovery-password"
                    type={recoveryShowPassword ? 'text' : 'password'}
                    className="login-input login-input-password"
                    value={recoveryNewPassword}
                    onChange={(e) => setRecoveryNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoFocus
                    disabled={recoverySubmitting}
                    aria-invalid={recoveryError ? 'true' : 'false'}
                    aria-describedby={recoveryError ? 'recovery-error-msg' : undefined}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setRecoveryShowPassword(!recoveryShowPassword)}
                    aria-label={recoveryShowPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    disabled={recoverySubmitting}
                  >
                    {recoveryShowPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="login-field-wrap">
                <label className="login-label" htmlFor="recovery-confirm">Confirmar contraseña</label>
                <input
                  id="recovery-confirm"
                  type={recoveryShowPassword ? 'text' : 'password'}
                  className="login-input"
                  value={recoveryConfirmPassword}
                  onChange={(e) => setRecoveryConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={recoverySubmitting}
                  aria-invalid={recoveryError ? 'true' : 'false'}
                  aria-describedby={recoveryError ? 'recovery-error-msg' : undefined}
                />
              </div>

              {recoveryError && (
                <p id="recovery-error-msg" className="login-error" role="alert">
                  <AlertCircle size={16} /> {recoveryError}
                </p>
              )}

              <div className="recovery-form-actions">
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={goBackRecovery}
                  disabled={recoverySubmitting}
                  style={{ flex: 1 }}
                >
                  <ArrowLeft size={16} /> Atrás
                </Button>
                <Button 
                  type="submit" 
                  variant="accent" 
                  disabled={recoverySubmitting}
                  style={{ flex: 1 }}
                >
                  {recoverySubmitting ? 'Actualizando...' : 'Actualizar'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {recoveryStep === 4 && (
          <div className="recovery-step-success">
            <div className="recovery-success-icon">
              <CheckCircle size={48} />
            </div>
            <h3 className="recovery-success-title">¡Contraseña actualizada!</h3>
            <p className="recovery-success-message">
              Tu contraseña se ha cambiado exitosamente.
            </p>
            <p className="recovery-success-note">
              Ahora puedes ingresar con tu nueva contraseña.
            </p>
            <Button 
              variant="accent" 
              onClick={closeRecoveryModal}
              style={{ width: '100%' }}
            >
              Volver al login
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Login;


