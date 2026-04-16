import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getBusinessById,
  getProductsByBusiness,
  getReviewsByBusiness,
  formatCOP,
} from '../services/api';
import Button from '../components/UI/Button';
import {
  Store,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Instagram,
  Facebook,
  TrendingUp,
  ShoppingBag,
  Star,
  ArrowLeft,
  PackageOpen,
} from 'lucide-react';
import './BusinessProfile.css';
import { BusinessProfileSkeleton } from '../components/UI/Skeleton';

const sectorLabels = {
  moda: 'Moda',
  fashion: 'Moda',
  'salud y belleza': 'Salud y Belleza',
  'salud-belleza': 'Salud y Belleza',
  'health-beauty': 'Salud y Belleza',
  alimentos: 'Alimentos',
  food: 'Alimentos',
  servicios: 'Servicios',
  services: 'Servicios',
  hogar: 'Hogar',
  home: 'Hogar',
  restaurantes: 'Restaurantes',
  restaurants: 'Restaurantes',
};

const BusinessProfile = () => {
  const { id } = useParams();

  const [business, setBusiness] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const businessData = await getBusinessById(id);
        setBusiness(businessData);

        if (businessData) {
          const [productsData, reviewsData] = await Promise.all([
            getProductsByBusiness(businessData.id),
            getReviewsByBusiness(businessData.id),
          ]);
          setProducts(productsData.filter(p => p.isActive !== false));
          setReviews(reviewsData);
        }
      } catch (error) {
        console.error('Error cargando perfil del negocio:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Tag Manager Tracker para visualización de negocio
  useEffect(() => {
    if (business) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'ver_negocio',
        negocio_nombre: business.name,
      });
    }
  }, [business?.id, business?.name]);

  // Rating promedio
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const getWhatsAppNumber = () => {
    const candidates = [
      business?.whatsapp,
      business?.phone,
      business?.contact_number,
      business?.contactNumber,
      business?.socialMedia?.whatsapp,
    ];

    const valid = candidates
      .map(value => String(value ?? '').trim())
      .find(value => value.length > 0);

    if (!valid) return null;
    const digits = valid.replace(/\D/g, '');
    return digits.length ? digits : null;
  };

  const getWhatsAppLink = () => {
    const phone = getWhatsAppNumber();
    if (!phone) return null;
    const text = encodeURIComponent(`Hola, vi su negocio "${business.name}" en la Vitrina Empresarial y me gustaría más información.`);
    return `https://wa.me/${phone}?text=${text}`;
  };

  const getSocialLink = (platform, value) => {
    if (!value) return null;
    const raw = String(value).trim();
    if (!raw) return null;
    if (/^https?:\/\//i.test(raw)) return raw;

    const username = raw.replace(/^@/, '').replace(/\s+/g, '');
    if (!username) return null;

    if (platform === 'instagram') return `https://instagram.com/${username}`;
    if (platform === 'facebook') return `https://facebook.com/${username}`;
    if (platform === 'tiktok') return `https://www.tiktok.com/@${username}`;
    return null;
  };

  const whatsappLink = getWhatsAppLink();
  const instagramLink = getSocialLink('instagram', business?.socialMedia?.instagram);
  const facebookLink = getSocialLink('facebook', business?.socialMedia?.facebook);
  const tiktokLink = getSocialLink('tiktok', business?.socialMedia?.tiktok);

  // Loading
  if (loading) {
    return <BusinessProfileSkeleton />;
  }

  // Not found
  if (!business) {
    return (
      <div className="container biz-not-found">
        <Store size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
        <h1>Negocio no encontrado</h1>
        <p>El emprendimiento que buscas no existe o ha sido desactivado.</p>
        <Link to="/">
          <Button variant="accent">
            <ArrowLeft size={16} /> Volver al inicio
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="biz-profile container">
      {/* Breadcrumb */}
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/" className="flex items-center gap-2 text-muted" style={{ fontWeight: 500, display: 'inline-flex', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Volver a la vitrina
        </Link>
      </div>

      {/* ======= HERO BANNER ======= */}
      <div className="biz-hero">
        <div className="biz-hero-banner" />
        <div className="biz-hero-content">
          {business.imageUrl ? (
            <img src={business.imageUrl} alt={business.name} className="biz-hero-avatar" />
          ) : (
            <div className="biz-hero-avatar-placeholder"><Store size={40} /></div>
          )}

          <div className="biz-hero-info">
            <h1 className="biz-hero-name">{business.name}</h1>
            <p className="biz-hero-sector">{sectorLabels[business.sector] || 'Emprendimiento'}</p>
            {business.address && (
              <p className="biz-hero-address"><MapPin size={14} /> {business.address}</p>
            )}
          </div>
        </div>

        {/* Rating resumen en hero */}
        {avgRating && (
          <div style={{ padding: '0 2rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '2px' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} size={16}
                  fill={star <= Math.round(parseFloat(avgRating)) ? '#f59e0b' : 'none'}
                  color={star <= Math.round(parseFloat(avgRating)) ? '#f59e0b' : '#d2d2d7'}
                />
              ))}
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{avgRating}</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              ({reviews.length} reseña{reviews.length !== 1 ? 's' : ''})
            </span>
          </div>
        )}
      </div>

      {/* ======= LAYOUT: SIDEBAR + PRODUCTS ======= */}
      <div className="biz-layout">

        {/* --- SIDEBAR --- */}
        <aside className="biz-sidebar">
          {/* Descripción */}
          {business.description && (
            <div className="biz-sidebar-card">
              <h3 className="biz-sidebar-title">Sobre nosotros</h3>
              <p className="biz-description">{business.description}</p>
            </div>
          )}

          {/* Contacto */}
          <div className="biz-sidebar-card">
            <h3 className="biz-sidebar-title">Contacto</h3>
            <div className="biz-contact-list">
              {whatsappLink && (
                <div className="biz-contact-item">
                  <div className="biz-contact-icon" style={{ background: 'rgba(37, 211, 102, 0.1)', color: '#25D366' }}>
                    <MessageCircle size={16} />
                  </div>
                  <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </div>
              )}
              {!whatsappLink && (
                <div className="biz-contact-item biz-contact-item-muted">
                  <div className="biz-contact-icon">
                    <MessageCircle size={16} />
                  </div>
                  <span>Este negocio no tiene número de WhatsApp</span>
                </div>
              )}
              {business.email && (
                <div className="biz-contact-item">
                  <div className="biz-contact-icon"><Mail size={16} /></div>
                  <a href={`mailto:${business.email}`}>{business.email}</a>
                </div>
              )}
            </div>
          </div>

          {/* Redes Sociales */}
          {(business.socialMedia?.instagram || business.socialMedia?.facebook || business.socialMedia?.tiktok) && (
            <div className="biz-sidebar-card">
              <h3 className="biz-sidebar-title">Redes Sociales</h3>
              <div className="biz-social-list">
                {business.socialMedia.instagram && instagramLink && (
                  <a
                    className="biz-social-link"
                    href={instagramLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Instagram size={18} /> {business.socialMedia.instagram}
                  </a>
                )}
                {business.socialMedia.facebook && facebookLink && (
                  <a
                    className="biz-social-link"
                    href={facebookLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Facebook size={18} /> {business.socialMedia.facebook}
                  </a>
                )}
                {business.socialMedia.tiktok && tiktokLink && (
                  <a
                    className="biz-social-link"
                    href={tiktokLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <TrendingUp size={18} /> {business.socialMedia.tiktok}
                  </a>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* --- PRODUCTS GRID --- */}
        <div className="biz-main">
          <div className="biz-products-header">
            <h2 className="biz-products-title">Productos y servicios</h2>
            <span className="biz-products-count">
              {products.length} producto{products.length !== 1 ? 's' : ''}
            </span>
          </div>

          {products.length > 0 ? (
            <div className="biz-products-grid">
              {products.map(product => (
                <Link to={`/producto/${product.id}`} key={product.id} className="biz-product-card">
                  <div className="biz-product-img-wrap">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.title} />
                    ) : (
                      <ShoppingBag size={40} style={{ opacity: 0.3, color: 'var(--text-secondary)' }} />
                    )}
                  </div>
                  <div className="biz-product-body">
                    <h3 className="biz-product-name">{product.title}</h3>
                    <p className="biz-product-desc">{product.description}</p>
                    <div className="biz-product-bottom">
                      <span className="biz-product-price">
                        {formatCOP(product.price)}
                      </span>
                      <span className={`biz-product-stock-tag ${product.stock > 0 ? 'available' : 'out'}`}>
                        {product.stock > 0 ? 'Disponible' : 'Agotado'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="biz-empty">
              <PackageOpen size={56} />
              <h3>Sin productos publicados</h3>
              <p>Este emprendimiento aún no ha publicado productos o servicios.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessProfile;