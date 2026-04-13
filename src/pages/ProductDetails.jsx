import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { getReviewsByProduct, addReview, getBusinessById, getProductById, formatCOP } from '../services/api';
import Button from '../components/UI/Button';
import {
  ShieldCheck, ArrowLeft, Heart, ShoppingBag, Truck, Zap,
  MessageCircle, Star, MessageSquare,
} from 'lucide-react';
import './ProductDetails.css';
import './Pqrs.css';
import Skeleton, { ProductDetailsSkeleton } from '../components/UI/Skeleton';

// =============================================
// STAR COMPONENTS
// =============================================

const StarDisplay = ({ rating, size = 16 }) => (
  <div className="reviews-stars">
    {[1, 2, 3, 4, 5].map(star => (
      <Star key={star} size={size}
        className={`reviews-star ${star <= Math.round(rating) ? 'filled' : ''}`}
        fill={star <= Math.round(rating) ? '#f59e0b' : 'none'} />
    ))}
  </div>
);

const StarPicker = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-picker">
      {[1, 2, 3, 4, 5].map(star => (
        <button key={star} type="button"
          className={`star-picker-btn ${star <= (hover || value) ? 'active' : ''}`}
          onMouseEnter={() => setHover(star)} onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}>
          <Star size={24} fill={star <= (hover || value) ? '#f59e0b' : 'none'} />
        </button>
      ))}
    </div>
  );
};

// =============================================
// REVIEWS SECTION
// =============================================

const ReviewsSection = ({ productId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ userName: '', rating: 0, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      setLoading(true);
      try { const data = await getReviewsByProduct(productId); setReviews(data); }
      catch (error) { console.error('Error cargando reseñas:', error); }
      finally { setLoading(false); }
    };
    fetchReviews();
  }, [productId]);

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0;

  const handleSubmitReview = async () => {
    if (!form.userName.trim() || !form.comment.trim() || form.rating === 0) return;
    setSubmitting(true);
    try {
      const newReview = await addReview({ productId, userName: form.userName, rating: form.rating, comment: form.comment });
      setReviews(prev => [newReview, ...prev]);
      setForm({ userName: '', rating: 0, comment: '' });
      setShowForm(false);
    } catch (error) { console.error('Error enviando reseña:', error); }
    finally { setSubmitting(false); }
  };

  const getInitials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  if (loading) {
    return (
      <div className="reviews-section container" aria-live="polite" aria-busy="true">
        <div className="reviews-panel">
          <div className="reviews-header">
            <div>
              <Skeleton width="280px" height="1.8rem" style={{ marginBottom: '0.5rem' }} />
              <Skeleton width="120px" height="1rem" />
            </div>
            <Skeleton width="140px" height="2.2rem" borderRadius="var(--radius-full)" />
          </div>

          {[1, 2, 3].map((item) => (
            <div className="review-item" key={item}>
              <div className="review-top" style={{ marginBottom: '0.75rem' }}>
                <div className="review-author" style={{ gap: '0.8rem' }}>
                  <Skeleton variant="circle" width="38px" height="38px" />
                  <Skeleton width="140px" height="1rem" />
                </div>
                <Skeleton width="90px" height="0.9rem" />
              </div>
              <Skeleton width="110px" height="1rem" style={{ marginBottom: '0.7rem' }} />
              <Skeleton width="100%" height="0.95rem" style={{ marginBottom: '0.45rem' }} />
              <Skeleton width="92%" height="0.95rem" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="reviews-section container">
      <div className="reviews-panel">
        <div className="reviews-header">
          <div>
            <h2 className="reviews-title">Calificaciones y comentarios</h2>
            <span className="reviews-count">{reviews.length} reseña{reviews.length !== 1 ? 's' : ''}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            {reviews.length > 0 && (
              <div className="reviews-summary">
                <span className="reviews-avg-score">{avgRating}</span>
                <div className="reviews-avg-details">
                  <StarDisplay rating={parseFloat(avgRating)} size={18} />
                  <span className="reviews-count">Promedio general</span>
                </div>
              </div>
            )}
            <Button variant="accent" size="sm" onClick={() => setShowForm(!showForm)}>
              <MessageSquare size={16} /> {showForm ? 'Cancelar' : 'Escribir reseña'}
            </Button>
          </div>
        </div>

        {showForm && (
          <div className="review-form">
            <h3 className="review-form-title">Tu opinión</h3>
            <div className="review-form-group">
              <label className="review-form-label">Tu nombre</label>
              <input className="review-form-input" type="text" placeholder="Ej: María García"
                value={form.userName} onChange={(e) => setForm(prev => ({ ...prev, userName: e.target.value }))} />
            </div>
            <div className="review-form-group">
              <label className="review-form-label">Calificación</label>
              <StarPicker value={form.rating} onChange={(rating) => setForm(prev => ({ ...prev, rating }))} />
            </div>
            <div className="review-form-group">
              <label className="review-form-label">Comentario</label>
              <textarea className="review-form-textarea" placeholder="Cuéntanos tu experiencia con este producto..."
                value={form.comment} onChange={(e) => setForm(prev => ({ ...prev, comment: e.target.value }))} />
            </div>
            <div className="review-form-actions">
              <Button variant="accent" onClick={handleSubmitReview} disabled={submitting}>
                {submitting ? 'Enviando...' : 'Publicar reseña'}
              </Button>
            </div>
          </div>
        )}

        {reviews.length > 0 ? (
          <div className="reviews-list">
            {reviews.map(review => (
              <div className="review-item" key={review.id}>
                <div className="review-top">
                  <div className="review-author">
                    <div className="review-avatar">{getInitials(review.userName)}</div>
                    <span className="review-name">{review.userName}</span>
                  </div>
                  <span className="review-date">{review.date}</span>
                </div>
                <div className="review-stars">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={star} size={15}
                      className={`reviews-star ${star <= review.rating ? 'filled' : ''}`}
                      fill={star <= review.rating ? '#f59e0b' : 'none'} />
                  ))}
                </div>
                <p className="review-comment">{review.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="reviews-empty">
            <MessageSquare size={40} style={{ opacity: 0.3 }} />
            <p>Aún no hay reseñas para este producto. ¡Sé el primero en opinar!</p>
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================
// CATEGORY LABELS
// =============================================

const categoryLabels = {
  fashion: 'Moda',
  'health-beauty': 'Salud y Belleza',
  food: 'Alimentos',
  services: 'Servicios',
  home: 'Hogar',
  restaurants: 'Restaurantes',
  general: 'General',
};

// =============================================
// MAIN PRODUCT DETAILS PAGE
// =============================================

const ProductDetails = () => {
  const { id } = useParams();
  const { products, users, productsLoading } = useAppContext();
  const [businessContact, setBusinessContact] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);

  const product = detailProduct || products.find(p => parseInt(p.id, 10) === parseInt(id, 10));

  useEffect(() => {
    let cancelled = false;

    if (productsLoading) return undefined;

    if (product) {
      setDetailProduct(product);
      return undefined;
    }

    (async () => {
      try {
        const loadedProduct = await getProductById(id);
        if (!cancelled) {
          setDetailProduct(loadedProduct);
        }
      } catch (error) {
        console.error('Error cargando producto por id:', error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, product, productsLoading]);

  useEffect(() => {
    if (product) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        'event': 'ver_producto',
        'producto_nombre': product.title || product.name
      });
    }
  }, [product?.id]);

  useEffect(() => {
    if (!product?.businessId) {
      setBusinessContact(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const b = await getBusinessById(product.businessId);
        if (!cancelled && b) {
          setBusinessContact({
            name: b.name,
            phone: (b.whatsapp).replace(/\D/g, ''),
          });
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => { cancelled = true; };
  }, [product]);

  if (productsLoading) {
    return <ProductDetailsSkeleton />;
  }

  if (!product) {
    return (
      <div className="container pd-not-found">
        <h1>Producto no encontrado</h1>
        <Link to="/">Volver al inicio</Link>
      </div>
    );
  }

  const sellerFromUser = users.find(u => u.id === product.sellerId);
  const seller = businessContact
    ? { name: businessContact.name, phone: businessContact.phone }
    : (sellerFromUser || { name: 'Vendedor Desconocido', phone: '' });
    const businessLink = product.businessId ? `/negocio/${product.businessId}` : null;
  const soldCount = (product.id * 7) % 500;

  const handleWhatsApp = () => {
    const phone = String(seller.phone ?? '').replace(/\D/g, '');
    const text = encodeURIComponent(`Hola ${seller.name}, me interesa el producto "${product.title}" que vi en Soledad Conecta.`);
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  return (
    <div className="container pd-page">
      {/* Breadcrumb */}
      <div className="pd-breadcrumb">
        <Link to="/"><ArrowLeft size={18} /> Volver a la vitrina</Link>
      </div>

      {/* Main Card */}
      <div className="pd-card">
        {/* Image */}
        <div className="pd-image-side">
          {product.imageUrl || product.image_url ? (
            <img src={product.imageUrl || product.image_url} alt={product.title} />
          ) : (
            <ShoppingBag size={120} className="pd-image-placeholder" />
          )}
        </div>

        {/* Details */}
        <div className="pd-details-side">

          <h1 className="pd-title">{product.title}</h1>

          <div className="pd-seller-row">
            <span className="pd-seller-label">Vendido por:</span>
            {businessLink ? (
              <Link to={businessLink} className="pd-seller-name">{seller.name}</Link>
            ) : (
              <span className="pd-seller-name">{seller.name}</span>
            )}
          </div>

          {/* Price */}
          <div className="pd-price-section">
            <div className="pd-price">
              {formatCOP(product.price)}
            </div>
          </div>

          {/* Shipping */}


          {/* Stock */}
          <div className="pd-stock-section">
            <p className="pd-stock-title">Stock disponible</p>
            <div className="pd-stock-info">
              Cantidad: <strong>1 unidad</strong>
              {product.stock > 0 ? (
                <span className="pd-stock-available">({product.stock} disponibles)</span>
              ) : (
                <span className="pd-stock-out">(Sin stock)</span>
              )}
            </div>
          </div>

          {/* WhatsApp Button */}
          <button
            className="pd-whatsapp-btn"
            onClick={handleWhatsApp}
            disabled={product.stock === 0 || !String(seller.phone ?? '').replace(/\D/g, '')}
          >
            <MessageCircle size={20} />
            {product.stock > 0 ? 'Contactar por WhatsApp' : 'Agotado'}
          </button>

          {/* Trust Badge */}
          <div className="pd-trust">
            <ShieldCheck size={20} className="pd-trust-icon" />
            <div><strong>Compra Segura</strong>, procesada a través del vendedor directamente.</div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="pd-description">
        <h2 className="pd-description-title">Lo que tienes que saber de este producto</h2>
        <div className="pd-description-body">
          <p>{product.description}</p>
        </div>
      </div>

      {/* Reviews */}
      <ReviewsSection productId={product.id} />
    </div>
  );
};

export default ProductDetails;