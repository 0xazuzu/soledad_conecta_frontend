import React from 'react';
import { Shield } from 'lucide-react';
import './StaticPage.css';

const Seguridad = () => {
  return (
    <div className="static-page-container fade-in">
      <div className="static-page-header">
        <h1 className="static-page-title"><Shield size={36} style={{ verticalAlign: 'middle', marginRight: '10px', color: 'var(--accent-color)' }} /> Seguridad en Soledad Conecta</h1>
        <p className="static-page-subtitle">Protegemos tu conexión con el ecosistema digital.</p>
      </div>
      
      <div className="static-page-content">
        <h2>1. Autenticación y Cuentas</h2>
        <p>En <strong>Soledad Conecta</strong>, la seguridad de la información de cuenta es nuestra máxima prioridad. Manejamos encriptación de extremo a extremo para el cifrado de las contraseñas de todos nuestros usuarios y emprendedores utilizando tecnologías robustas aprobadas en industria (bcrypt).</p>

        <h2>2. Transacciones entre Emprendedor y Cliente</h2>
        <p>Soledad Conecta funciona como una <strong>vitrina digital</strong>. Nosotros no procesamos los pagos ni somos parte de la transacción monetaria interbancaria. Esto significa que estás protegido al tratar directamente a través de canales de WhatsApp verificados. Sin embargo, te aconsejamos tomar las siguientes precauciones al hacer transferencias:</p>
        <ul>
          <li>Nunca compartas códigos bancarios ni OTPs enviados a tu teléfono celular.</li>
          <li>Confirma la identidad del emprendedor si decides recoger el producto en persona.</li>
          <li>Utiliza las redes sociales vinculadas en la plataforma para validar actividad auténtica.</li>
        </ul>

        <h2>3. Protección contra Fraudes</h2>
        <p>Si llegas a identificar a un usuario realizando cobros indebidos, manejando un perfil falso o incumpliendo con el reporte del catálogo acordado, por favor utiliza el sistema institucional de <strong>PQRS</strong>. Nuestro equipo de administración verificará su perfil y se reserva el derecho de retirar cuentas infractoras sin previo aviso a favor de la seguridad local de los soledeños.</p>

        <h2>4. Ciberseguridad de Navegación</h2>
        <p>Las conexiones realizadas a nuestro portal garantizan protección TLS 1.3 (HTTPS). Garantizamos que tu tráfico desde el explorador a nuestros servidores no es interceptable ni alterable.</p>
      </div>
    </div>
  );
};

export default Seguridad;
