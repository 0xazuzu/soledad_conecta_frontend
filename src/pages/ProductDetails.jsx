import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { ShieldCheck, ArrowLeft, Heart, ShoppingBag, Truck, Zap, MessageCircle } from 'lucide-react';


const ProductDetails = () => {
  const { id } = useParams();
  const { products, users } = useAppContext();
  
  const product = products.find(p => p.id === parseInt(id));
  
  if (!product) {
    return (
      <div className="container" style={{ paddingTop: '4rem', textAlign: 'center' }}>
        <h1 className="h2">Producto no encontrado</h1>
        <Link to="/" style={{ color: 'var(--accent-color)', marginTop: '1rem', display: 'inline-block' }}>Volver al inicio</Link>
      </div>
    );
  }

  const seller = users.find(u => u.id === product.sellerId) || { name: 'Vendedor Desconocido', phone: '' };

  // Funciones y datos calculados (mock)
  const soldCount = (product.id * 7) % 500; // random mock sale count
  
  const handleWhatsApp = () => {
    // Redirige a WhatsApp con un mensaje predefinido
    const phone = seller.phone ? seller.phone.replace(/\D/g, '') : '';
    const text = encodeURIComponent(`Hola ${seller.name}, me interesa el producto "${product.title}" que vi en la tienda.`);
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  return (
    <div className="container">
      {/* Breadcrumb / Botón de retroceso */}
      <div style={{ marginBottom: '1.5rem', paddingTop: '1rem' }}>
        <Link to="/" className="flex items-center gap-2 text-muted" style={{ fontWeight: 500, display: 'inline-flex' }}>
          <ArrowLeft size={18} /> Volver a los resultados
        </Link>
      </div>

      <div className="glass-panel" style={{ padding: '0', display: 'flex', overflow: 'hidden', minHeight: '600px', backgroundColor: 'var(--surface-color)', flexWrap: 'wrap' }}>
        
        {/* Lado M: Imágenes */}
        <div style={{ flex: '1 1 60%', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, backgroundColor: '#fff', minHeight: '400px' }}>
            {product.imageUrl ? (
              <img 
                src={product.imageUrl} 
                alt={product.title} 
                style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }}
              />
            ) : (
               <ShoppingBag size={120} className="text-muted" style={{ opacity: 0.2 }} />
            )}
          </div>
        </div>

        {/* Lado D: Detalles y Botón de Venta */}
        <div style={{ flex: '1 1 40%', padding: '2.5rem', minWidth: '350px', display: 'flex', flexDirection: 'column' }}>
          
          <div className="flex justify-between items-start" style={{ marginBottom: '0.75rem' }}>
            <span className="text-muted text-sm" style={{ fontWeight: 500 }}>Nuevo  |  +{soldCount} vendidos</span>
            <button style={{ color: 'var(--accent-color)' }}>
              <Heart size={24} />
            </button>
          </div>

          <h1 className="h2" style={{ marginBottom: '1rem', lineHeight: 1.25, fontWeight: 700, fontSize: '1.8rem' }}>
            {product.title}
          </h1>

          <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem' }}>
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Vendido por: </span>
            <span style={{ fontWeight: 600, color: 'var(--accent-color)', fontSize: '1rem' }}>
              {seller.name}
            </span>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <span style={{ fontSize: '2.8rem', fontWeight: 300, letterSpacing: '-1.5px', color: 'var(--text-primary)' }}>
              $ {product.price.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
            </span>
            <div className="text-muted" style={{ marginTop: '0.5rem', fontSize: '1.05rem' }}>
              en <span style={{ color: '#00a650', fontWeight: 500 }}>3 cuotas sin interés</span> de ${(product.price / 3).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* Detalles de entrega y stock */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <Truck size={24} style={{ color: '#00a650', marginTop: '4px' }} />
            <div>
              <div style={{ color: '#00a650', fontWeight: 600, fontSize: '1.05rem' }}>Llega gratis mañana <Zap size={14} style={{ display: 'inline', fill: '#00a650' }}/></div>
              <p className="text-sm text-muted" style={{ marginTop: '0.2rem' }}>Comprando dentro de las próximas 5 horas</p>
            </div>
          </div>

          {/* Selector de stock */}
          <div style={{ marginBottom: '2.5rem' }}>
            <p style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Stock disponible</p>
            
            <div style={{ marginTop: '1rem', fontSize: '1.05rem' }}>
              Cantidad: <strong>1 unidad</strong> 
              {product.stock > 0 ? (
                <span className="text-muted text-sm" style={{ marginLeft: '8px' }}>({product.stock} disponibles)</span>
              ) : (
                <span style={{ marginLeft: '8px', color: '#ff3333', fontWeight: 500 }}>(Sin stock)</span>
              )}
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex flex-col gap-3" style={{ marginTop: 'auto' }}>
            <button 
              onClick={handleWhatsApp}
              className="flex justify-center items-center gap-2"
              disabled={product.stock === 0}
              style={{
                backgroundColor: product.stock > 0 ? 'var(--whatsapp-color)' : 'var(--text-secondary)',
                color: '#fff',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '1.1rem',
                border: 'none',
                cursor: product.stock > 0 ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s, transform 0.1s',
                width: '100%',
                boxShadow: 'var(--shadow-md)'
              }}
              onMouseOver={(e) => {
                if (product.stock > 0) e.currentTarget.style.backgroundColor = 'var(--whatsapp-hover)';
              }}
              onMouseOut={(e) => {
                if (product.stock > 0) e.currentTarget.style.backgroundColor = 'var(--whatsapp-color)';
              }}
              onMouseDown={(e) => {
                if (product.stock > 0) e.currentTarget.style.transform = 'scale(0.98)';
              }}
              onMouseUp={(e) => {
                if (product.stock > 0) e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <MessageCircle size={22} />
              {product.stock > 0 ? 'Comprar por WhatsApp' : 'Agotado'}
            </button>
          </div>

          {/* Trust badges */}
          <div className="text-sm text-muted" style={{ marginTop: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="flex gap-3">
              <ShieldCheck size={20} style={{ flexShrink: 0, color: 'var(--text-secondary)' }} />
              <div>
                 <strong style={{ color: 'var(--text-primary)' }}>Compra Segura</strong>, procesada a través del vendedor directamente.
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Sección Descripción */}
      <div className="glass-panel" style={{ marginTop: '2rem', padding: '3rem', marginBottom: '4rem' }}>
        <h2 className="h2" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          Lo que tienes que saber de este producto
        </h2>
        
        <div style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-primary)' }}>
          <p style={{ marginBottom: '1.5rem', whiteSpace: 'pre-line' }}>{product.description}</p>
          <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <li>Categoría del producto: <strong style={{ textTransform: 'capitalize' }}>{product.category}</strong></li>
            <li>Garantía extendida por el vendedor.</li>
            <li>Revisado bajo calidad estricta.</li>
            <li>Excelente rendimiento visual y durabilidad garantizada.</li>
          </ul>
        </div>
      </div>

    </div>
  );
};

export default ProductDetails;
