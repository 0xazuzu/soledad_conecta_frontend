import React from 'react';
import { Shield } from 'lucide-react';
import './StaticPage.css';

const Privacidad = () => {
  return (
    <div className="static-page-container fade-in">
      <div className="static-page-header">
        <h1 className="static-page-title">Aviso de Privacidad</h1>
        <p className="static-page-subtitle">Transparencia en el manejo de tu información.</p>
      </div>
      
      <div className="static-page-content">
        <h2>Declaración Preliminar</h2>
        <p>En cumplimiento a lo regulado por la <strong>Ley 1581 de 2012</strong> en Colombia y sus decretos reglamentarios, <strong>Soledad Conecta</strong>, en su carácter legal como portal digital gestionado para la Alcaldía, garantiza que el derecho constitucional del Hábeas Data de los titulares de la información es respetado y de prioridad inviolable.</p>

        <h2>1. Información Recopilada</h2>
        <p>Recopilamos únicamente aquellos datos necesarios para brindar los servicios principales de la plataforma. Para dueños de locales y emprendedores recolectamos:</p>
        <ul>
          <li>Nombres, apellidos y/o nombre de marca comercial.</li>
          <li>Contacto público del local: WhatsApp y Teléfono.</li>
          <li>Correos electrónicos de administración e inicio de sesión.</li>
          <li>Categorización del sector (como Alimenticio, Tecnológico, Textil).</li>
        </ul>

        <h2>2. Uso y Finalidad de los Datos</h2>
        <p>Los datos consignados tienen una naturaleza comercial y pública bajo el consentimiento del emprendedor para que el municipio de Soledad, Atlántico y clientes potenciales puedan ponerse en contacto directo de manera eficiente. No vendemos sus bases de datos ni usamos perfilamiento invasivo publicitario para intermediarios de terceros.</p>

        <h2>3. Derechos del Titular (Hábeas Data)</h2>
        <p>Cualquier ciudadano, usuario o emprendedor tiene el derecho de visualizar, acceder, rectificar o eliminar su información consignada en <strong>Soledad Conecta</strong>. Puede reclamar o cambiar sus propios datos desde el Panel Emprendedor, o elevar una queja exigiendo la supresión y revocatoria de sus cuentas usando nuestros canales de PQRS dispuestos legalmente.</p>

        <h2>4. Tratamiento de Datos de Terceros (Navegantes)</h2>
        <p>Los usuarios civiles que exploran el directorio web únicamente actúan como traficantes orgánicos, no recopilamos ni requerimos registro para transitar productos en la página principal. Respetamos los estándares del rastreo libre de sesión.</p>
      </div>
    </div>
  );
};

export default Privacidad;
