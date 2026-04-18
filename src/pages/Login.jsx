import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getAuthSession, requestPasswordReset, updatePassword, loginWithPassword } from '../services/api';
import Button from '../components/UI/Button';
import soledadConectaLightLogo from '../assets/soledad-conecta-light.webp';
import soledadConectaDarkLogo from '../assets/soledad-conecta-dark.webp';
import './Login.css';

function friendlyLoginFailureMessage(err) {
  if (!(err instanceof Error)) return 'Ocurrió un error al iniciar sesión.';
  const m = err.message;
  if (m === 'Failed to fetch' || m.includes('NetworkError')) {
    return 'No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.';
  }
  return m;
}

function isSafeInternalPath(value) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//');
}

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextParam = searchParams.get('next');
  const { login, addToast, theme } = useAppContext();
  const currentLogo = theme === 'dark' ? soledadConectaDarkLogo : soledadConectaLightLogo;
  const isAdminRole = (role) => ['admin', 'administrador', 'Admin'].includes(role);
  const isMerchantRole = (role) => ['comerciante', 'emprendedor', 'Entrepreneur', 'Comerciante'].includes(role);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);
  const [temporaryToken, setTemporaryToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordChangeError, setPasswordChangeError] = useState('');
  const [passwordChangeSubmitting, setPasswordChangeSubmitting] = useState(false);

  // Recovery flow state
  const [showRecoveryFlow, setShowRecoveryFlow] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState(1); // 1: email, 2: verify code, 3: new password
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState('');
  const [recoveryTemporaryToken, setRecoveryTemporaryToken] = useState('');
  const [recoveryShowPassword, setRecoveryShowPassword] = useState(false);
  const [recoveryError, setRecoveryError] = useState('');
  const [recoverySubmitting, setRecoverySubmitting] = useState(false);

  useEffect(() => {
    if (getAuthSession()) {
      const next = nextParam;
      navigate(isSafeInternalPath(next) ? next : '/', { replace: true });
    }
  }, [navigate, nextParam]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError('');
    if (!email.trim() || !password) {
      setFieldError('Completa el correo y la contraseña.');
      return;
    }
    setSubmitting(true);
    try {
      const authResult = await login(email.trim(), password);

      if (authResult?.requiresPasswordChange) {
        setRequiresPasswordChange(true);
        setTemporaryToken(authResult.token || '');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordChangeError('');
        addToast('Debes cambiar la contraseña temporal para continuar.', 'info');
        return;
      }

      const user = authResult?.user;
      addToast(`¡Bienvenido de nuevo, ${user.name}!`, 'success');
      const next = searchParams.get('next');
      if (isSafeInternalPath(next)) {
        navigate(next, { replace: true });
        return;
      }
      if (isAdminRole(user.role)) navigate('/administrador', { replace: true });
      else if (isMerchantRole(user.role)) navigate('/emprendedor', { replace: true });
      else navigate('/', { replace: true });
    } catch (err) {
      setFieldError(friendlyLoginFailureMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordChangeSubmit = async (e) => {
    e.preventDefault();
    setPasswordChangeError('');

    if (!newPassword || !confirmPassword) {
      setPasswordChangeError('Llene los 2 campos de contraseña.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordChangeError('Las contraseñas no coinciden.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordChangeError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    setPasswordChangeSubmitting(true);
    try {
      await updatePassword(newPassword, confirmPassword, temporaryToken);
      addToast('Contraseña actualizada. Inicia sesión con tu nueva clave.', 'success');
      setRequiresPasswordChange(false);
      setTemporaryToken('');
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordChangeError(err instanceof Error ? err.message : 'No se pudo actualizar la contraseña.');
    } finally {
      setPasswordChangeSubmitting(false);
    }
  };

  const openRecoveryModal = () => {
    setRecoveryStep(1);
    setRecoveryEmail('');
    setRecoveryCode('');
    setRecoveryNewPassword('');
    setRecoveryConfirmPassword('');
    setRecoveryTemporaryToken('');
    setRecoveryError('');
    setShowRecoveryFlow(true);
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
      } catch (err) {
        setRecoveryError(err.message || 'Ocurrió un error. Intenta de nuevo.');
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

      setRecoverySubmitting(true);
      try {
        const authResult = await loginWithPassword(recoveryEmail.trim(), recoveryCode.trim());
        if (!authResult?.requiresPasswordChange || !authResult?.token) {
          setRecoveryError('El código no es válido para recuperación de contraseña.');
          return;
        }
        setRecoveryTemporaryToken(authResult.token);
        setRecoveryStep(3);
      } catch (err) {
        setRecoveryError(err instanceof Error ? err.message : 'No se pudo validar el código.');
      } finally {
        setRecoverySubmitting(false);
      }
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
        await updatePassword(recoveryNewPassword, recoveryConfirmPassword, recoveryTemporaryToken);
        setRecoveryStep(4);
        setRecoveryCode('');
        setRecoveryTemporaryToken('');
      } catch (err) {
        setRecoveryError(err instanceof Error ? err.message : 'No se pudo actualizar la contraseña.');
      } finally {
        setRecoverySubmitting(false);
      }
    }
  };

  const closeRecoveryModal = () => {
    setShowRecoveryFlow(false);
    setRecoveryStep(1);
    setRecoveryEmail('');
    setRecoveryCode('');
    setRecoveryNewPassword('');
    setRecoveryConfirmPassword('');
    setRecoveryTemporaryToken('');
    setRecoveryError('');
  };

  const goBackRecovery = () => {
    setRecoveryStep(recoveryStep - 1);
    setRecoveryError('');
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-card">
          <div className="login-card-header">
            <img src={currentLogo} alt="Soledad Conecta" className="login-card-logo" />
            <p className="login-kicker">Acceso privado</p>
            <h1 className="login-title">{requiresPasswordChange ? 'Actualiza tu contraseña' : 'Iniciar sesión'}</h1>
            <p className="login-subtitle">
              {requiresPasswordChange
                ? 'Tu acceso fue con contraseña temporal. Crea una nueva para continuar.'
                : 'Ingresa con tu correo y contraseña para administrar tu cuenta y tus productos.'}
            </p>
          </div>

          {showRecoveryFlow ? (
            <section className="login-recovery-panel" aria-labelledby="login-recovery-title">
              <div className="login-recovery-header">
                <div>
                  <p className="login-kicker">Recuperación</p>
                  <h2 id="login-recovery-title" className="login-recovery-title">
                    {recoveryStep === 1
                      ? 'Recuperar contraseña'
                      : recoveryStep === 2
                        ? 'Verificar código'
                        : recoveryStep === 3
                          ? 'Nueva contraseña'
                          : 'Contraseña actualizada'}
                  </h2>
                </div>
                {recoveryStep !== 4 ? (
                  <button type="button" className="login-recovery-back" onClick={closeRecoveryModal}>
                    <ArrowLeft size={16} /> Volver al login
                  </button>
                ) : null}
              </div>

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
            </section>
          ) : requiresPasswordChange ? (
            <form className="login-form" onSubmit={handlePasswordChangeSubmit} noValidate>
              <div className="login-field-wrap">
                <label className="login-label" htmlFor="login-temp-email">Correo de la cuenta</label>
                <input
                  id="login-temp-email"
                  type="email"
                  className="login-input"
                  value={email}
                  disabled
                  aria-readonly="true"
                />
              </div>

              <div className="login-field-wrap">
                <label className="login-label" htmlFor="login-new-password">Nueva contraseña</label>
                <div className="password-input-wrapper">
                  <input
                    id="login-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    className="login-input login-input-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoFocus
                    disabled={passwordChangeSubmitting}
                    aria-invalid={passwordChangeError ? 'true' : 'false'}
                    aria-describedby={passwordChangeError ? 'login-temp-pass-error' : undefined}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    aria-label={showNewPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    disabled={passwordChangeSubmitting}
                  >
                    {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="login-field-wrap">
                <label className="login-label" htmlFor="login-confirm-password">Confirmar nueva contraseña</label>
                <input
                  id="login-confirm-password"
                  type={showNewPassword ? 'text' : 'password'}
                  className="login-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={passwordChangeSubmitting}
                  aria-invalid={passwordChangeError ? 'true' : 'false'}
                  aria-describedby={passwordChangeError ? 'login-temp-pass-error' : undefined}
                />
              </div>

              {passwordChangeError ? (
                <p id="login-temp-pass-error" className="login-error" role="alert" aria-live="polite">
                  <AlertCircle size={16} /> {passwordChangeError}
                </p>
              ) : null}

              <Button type="submit" variant="accent" className="login-submit" disabled={passwordChangeSubmitting}>
                {passwordChangeSubmitting ? 'Actualizando...' : 'Actualizar contraseña'}
              </Button>

              <Button
                type="button"
                variant="secondary"
                className="login-submit login-submit-secondary"
                onClick={() => {
                  setRequiresPasswordChange(false);
                  setTemporaryToken('');
                  setNewPassword('');
                  setConfirmPassword('');
                  setPasswordChangeError('');
                }}
                disabled={passwordChangeSubmitting}
              >
                Volver al inicio de sesión
              </Button>
            </form>
          ) : (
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
          )}

          {!showRecoveryFlow ? (
            <div className="login-footer-section">
              <p className="login-footer">
                <Link to="/">← Volver a la vitrina</Link>
              </p>
              {!requiresPasswordChange ? (
                <button
                  type="button"
                  className="login-forgot-password-link"
                  onClick={openRecoveryModal}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <p className="login-legal">
          Al continuar aceptas nuestros{' '}
          <Link to="/terminos">términos</Link>,{' '}
          <Link to="/privacidad">privacidad</Link> y{' '}
          <Link to="/seguridad">seguridad</Link>.
        </p>
      </div>

    </div>
  );
};

export default Login;


