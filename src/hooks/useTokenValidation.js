import { useEffect, useCallback, useRef } from 'react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  validateSession, 
  isTokenExpired,
  isUserSuspended,
  getStoredSession 
} from '../utils/authInterceptor';

/**
 * Hook que valida periódicamente el estado de la sesión
 * - Verifica token expirado
 * - Verifica usuario suspendido
 * - Redirige a login si inválido
 * - Escucha eventos de logout desde otras tabs
 */
export function useTokenValidation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout, addToast } = useAppContext();
  const [accountBlockedReason, setAccountBlockedReason] = useState(null);
  const handlingInvalidSessionRef = useRef(false);

  const safeNavigateToLogin = useCallback(() => {
    // Evita replace redundante cuando ya estamos en la pantalla de login.
    if (location.pathname === '/iniciar-sesion') return;
    navigate('/iniciar-sesion', { replace: true });
  }, [navigate, location.pathname]);

  useEffect(() => {
    if (!currentUser) {
      handlingInvalidSessionRef.current = false;
    }
  }, [currentUser]);
  
  // Validación inmediata
  useEffect(() => {
    const validation = validateSession();
    
    if (!validation.valid && currentUser) {
      if (handlingInvalidSessionRef.current) return;

      let reason = validation.reason;
      switch (reason) {
        case 'TOKEN_EXPIRED':
          addToast('Tu sesión ha expirado. Por favor inicia sesión nuevamente.', 'warning', 4000);
          break;
        case 'USER_SUSPENDED':
          handlingInvalidSessionRef.current = true;
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setAccountBlockedReason('ADMIN_BLOCKED');
          return; // No redirigir aún, mostrar el modal primero
        case 'PASSCODE_REQUIRED':
          addToast('Debes cambiar la contraseña temporal antes de ingresar.', 'warning', 4500);
          break;
        case 'NO_TOKEN':
          addToast('Sesión inválida.', 'warning', 4000);
          break;
        default:
          break;
      }
      
      // Logout local y redirigir
      handlingInvalidSessionRef.current = true;
      (async () => {
        await logout();
        safeNavigateToLogin();
        handlingInvalidSessionRef.current = false;
      })();
    }
  }, [currentUser, logout, addToast, safeNavigateToLogin]);
  
  useEffect(() => {
    const interval = setInterval(() => {
      if (!currentUser) {
        clearInterval(interval);
        return;
      }
      
      const validation = validateSession();
      
      if (!validation.valid) {
        if (handlingInvalidSessionRef.current) return;

        console.warn('[useTokenValidation] Sesión inválida detectada en validación periódica:', validation.reason);
        // Si es suspensión de usuario, mostrar modal primero
        if (validation.reason === 'USER_SUSPENDED') {
          handlingInvalidSessionRef.current = true;
          setAccountBlockedReason('ADMIN_BLOCKED');
          return;
        }
        
        // Para otros casos, logout normal
        handlingInvalidSessionRef.current = true;
        
        (async () => {
          await logout();
          safeNavigateToLogin();
          
          switch (validation.reason) {
            case 'TOKEN_EXPIRED':
              addToast('Tu sesión ha expirado. Por favor inicia sesión nuevamente.', 'warning');
              break;
            case 'PASSCODE_REQUIRED':
              addToast('Debes cambiar la contraseña temporal antes de ingresar.', 'warning', 4500);
              break;
            default:
              break;
          }
          handlingInvalidSessionRef.current = false;
        })();
      }
    }, 30 * 1000); // 30 segundos
    
    return () => clearInterval(interval);
  }, [currentUser, logout, addToast, safeNavigateToLogin]);
  
  // Escucha eventos de logout desde otras tabs
  useEffect(() => {
    const handleAuthLogout = (event) => {
      if (handlingInvalidSessionRef.current) return;

      const reason = event.detail?.reason;
      console.warn('[useTokenValidation] Logout from another tab. Reason:', reason);
      
      if (reason === 'USER_SUSPENDED') {
        handlingInvalidSessionRef.current = true;
        setAccountBlockedReason('ADMIN_BLOCKED');
        return;
      }
      
      handlingInvalidSessionRef.current = true;
      
      (async () => {
        await logout();
        safeNavigateToLogin();
        
        if (reason === 'TOKEN_EXPIRED') {
          addToast('Tu sesión ha expirado.', 'warning');
        }
        if (reason === 'PASSCODE_REQUIRED') {
          addToast('Debes cambiar la contraseña temporal antes de ingresar.', 'warning', 4500);
        }
        handlingInvalidSessionRef.current = false;
      })();
    };
    
    window.addEventListener('auth:logout', handleAuthLogout);
    return () => window.removeEventListener('auth:logout', handleAuthLogout);
  }, [logout, addToast, safeNavigateToLogin]);
  
  // Función para validar manualmente (útil antes de operaciones críticas)
  const manualValidate = useCallback(() => {
    return validateSession();
  }, []);
  
  // Función para obtener estado actual del token
  const getTokenStatus = useCallback(() => {
    const session = getStoredSession();
    if (!session?.token) {
      return { status: 'no_token', expired: false, suspended: false };
    }
    
    return {
      status: 'valid',
      expired: isTokenExpired(session.token),
      suspended: isUserSuspended(session.token),
    };
  }, []);
  
  // Función para manejar logout después de bloqueo
  const handleAccountBlocked = useCallback(async () => {
    await logout();
    setAccountBlockedReason(null);
    safeNavigateToLogin();
  }, [logout, safeNavigateToLogin]);
  
  return { 
    manualValidate, 
    getTokenStatus,
    accountBlockedReason,
    handleAccountBlocked
  };
}
