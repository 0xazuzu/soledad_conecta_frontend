import React from 'react';
import './StaticPage.css';

const Terminos = () => {
  return (
    <div className="static-page-container fade-in">
      <div className="static-page-header">
        <h1 className="static-page-title">Términos y Condiciones</h1>
        <p className="static-page-subtitle">Pautas de convivencia en nuestro directorio.</p>
      </div>
      
      <div className="static-page-content">
        <h2>1. Naturaleza y Propósito</h2>
        <p><strong>Soledad Conecta</strong> es un directorio empresarial y plataforma de vitrina digital gratuita enfocada en dar visibilidad al comercio del municipio de Soledad. El uso de esta plataforma por parte tanto de emprendedores como de los clientes conlleva la aceptación plena de las disposiciones escritas en este acuerdo.</p>

        <h2>2. Condiciones para Emprendedores</h2>
        <ul>
          <li><strong>Veracidad:</strong> Toda la información suministrada al perfil de la tienda debe ser real. Productos engañosos, falsificados o ilegales serán motivo de terminación de la cuenta.</li>
          <li><strong>Autogestión:</strong> Usted es el único responsable absoluto por el precio, el stock mostrado, del soporte al cliente final que brinde, al igual que los riesgos asociados al inventario despachado.</li>
          <li><strong>No Pasarela:</strong> Soledad Conecta no se lucra con comisiones. Todo contacto a su WhatsApp o red social y sus respectivas negociaciones escapan de la jurisdicción institucional del portal.</li>
        </ul>

        <h2>3. Condiciones para el Usuario y Cliente</h2>
        <p>El portal opera como un canal publicitario y de enlace (match-making comercial). <strong>Reconoces explícitamente que no estás comprando un bien a "Soledad Conecta" o a la "Alcaldía"</strong>, sino tratando enteramente entre privados o PyMEs. Te recomendamos exigir comprobantes y actuar bajo principios comunes de diligencia y buena fe precontractual.</p>

        <h2>4. Moderación de Plataforma</h2>
        <p>La Administración del portal se reserva en su absoluta equidad el derecho a retirar, cambiar o denegar la visibilidad al público de fichas comerciales que violenten leyes de propiedad intelectual, publiquen spam agresivo en sus perfiles o mantengan catálogos inactivos.</p>

        <h2>5. Modificaciones</h2>
        <p>Estos Términos y Condiciones pueden ser actualizados a discreción institucional en virtud a mejoramiento del servicio ciudadano tecnológico o actualizaciones a requerimientos normativos.</p>
      </div>
    </div>
  );
};

export default Terminos;
