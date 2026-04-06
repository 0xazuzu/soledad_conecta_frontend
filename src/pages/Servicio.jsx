import React from 'react';
import { ShoppingBag } from 'lucide-react';
import './StaticPage.css';

const Servicio = () => {
  return (
    <div className="static-page-container fade-in">
      <div className="static-page-header">
        <h1 className="static-page-title">Servicio al Cliente</h1>
        <p className="static-page-subtitle">Pautas de soporte para la ciudadanía conectada.</p>
      </div>
      
      <div className="static-page-content">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <ShoppingBag size={48} color="var(--accent-color)" />
        </div>
        
        <h2>El Soporte que te Mereces</h2>
        <p>Nuestro ecosistema está pensado para potenciar de forma autónoma a emprendedores de Soledad. Al ser un puente en lugar de la tienda misma, nuestra capacidad de servicio abarca temas vinculados al portal tecnológico.</p>

        <h2>¿Con qué sí te podemos ayudar?</h2>
        <ul>
          <li><strong>Recuperación de cuentas:</strong> Si eres emprendedor y has perdido tus credenciales.</li>
          <li><strong>Bugs o fallos:</strong> Tiempos de carga lentos, menús rotos en dispositivos móviles o información errónea de tu catálogo atribuible al sistema.</li>
          <li><strong>Asesoría de registro:</strong> Si quieres dar de alta un comercio legítimo pero no has podido hacerlo.</li>
        </ul>

        <h2>¿Con qué no podemos ayudarte?</h2>
        <ul>
          <li><strong>Logística y domicilios:</strong> Cualquier consulta sobre si tu envío llegó o no, corresponde directamente al número de celular del negocio donde realizaste la promesa de compra.</li>
          <li><strong>Garantías de manufactura:</strong> Devoluciones de un bien defectuoso son estrictamente tratadas de acuerdo a la legislación de protección al consumidor (Estatuto del Consumidor, Ley 1480 de 2011) en directa exigencia ante el proveedor/dueño del negocio, no ante nuestro portal.</li>
        </ul>

        <p style={{ marginTop: '2rem' }}>Para solicitar servicio técnico de plataforma, por favor dirígete a la pestaña institucional <strong>PQRS</strong> ubicada tanto arriba como debajo en los menús de este portal.</p>
      </div>
    </div>
  );
};

export default Servicio;
