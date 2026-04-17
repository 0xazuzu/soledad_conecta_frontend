import React from 'react';
import { AlertCircle, LogOut } from 'lucide-react';
import './AccountBlockedModal.css';

/**
 * Modal que aparece cuando la cuenta del usuario es bloqueada por admin
 */
export const AccountBlockedModal = ({ isOpen, onLogout }) => {
  if (!isOpen) return null;

  return (
    <div className="account-blocked-overlay">
      <div className="account-blocked-modal">
        <div className="account-blocked-icon">
          <AlertCircle size={64} color="#dc3545" />
        </div>
        
        <h2 className="account-blocked-title">Cuenta Bloqueada</h2>
        
        <p className="account-blocked-message">
          Tu cuenta ha sido bloqueada por un administrador de la plataforma.
        </p>
        
        <div className="account-blocked-info">
          <p>
            <strong>¿Qué pasó?</strong>
          </p>
          <p>
            Tu cuenta ya no es activa. Si crees que esto es un error, por favor contacta con el administrador de la plataforma.
          </p>
        </div>
        
        <div className="account-blocked-contact">
          <p>
            <strong>📧 Contacto:</strong> Consulta con el equipo administrativo para más información.
          </p>
        </div>
        
        <button 
          className="account-blocked-logout-btn"
          onClick={onLogout}
        >
          <LogOut size={18} /> Cerrar Sesión
        </button>
      </div>
    </div>
  );
};
