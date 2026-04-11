import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import {
  getProductsBySeller,
  getMyBusiness,
  createMyBusiness,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  updateBusiness,
} from '../services/api';
import SearchBar from '../components/UI/SearchBar';
import Button from '../components/UI/Button';
import {
  Store,
  Package,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Image as ImageIcon,
  TrendingUp,
  AlertCircle,
  PackageOpen,
} from 'lucide-react';
import './EntrepreneurDashboard.css';
import { DashboardSkeleton } from '../components/UI/Skeleton';

// =============================================
// SUB-COMPONENTS: Modals
// =============================================

const Modal = ({ title, onClose, children, footer, canClose = true }) => (
  <div className="entre-modal-backdrop" onClick={canClose ? onClose : undefined}>
    <div className="entre-modal" onClick={(e) => e.stopPropagation()}>
      <div className="entre-modal-header">
        <h3 className="entre-modal-title">{title}</h3>
        {canClose && (
          <button className="entre-modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        )}
      </div>
      <div className="entre-modal-body">{children}</div>
      {footer && <div className="entre-modal-footer">{footer}</div>}
    </div>
  </div>
);

const ConfirmModal = ({ itemName, onConfirm, onCancel }) => (
  <Modal
    title="Confirmar acción"
    onClose={onCancel}
    footer={
      <>
        <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button variant="primary" onClick={onConfirm} style={{ backgroundColor: '#dc2626' }}>
          Eliminar
        </Button>
      </>
    }
  >
    <p className="entre-confirm-text">
      ¿Estás seguro de que deseas eliminar <strong>{itemName}</strong>? Esta acción no se puede deshacer.
    </p>
  </Modal>
);

const sectorLabels = {
  moda: 'Moda',
  'salud y belleza': 'Salud y Belleza',
  alimentos: 'Alimentos',
  servicios: 'Servicios',
  hogar: 'Hogar',
  restaurantes: 'Restaurantes',
};

const sectorAliases = {
  moda: 'moda',
  fashion: 'moda',
  'salud y belleza': 'salud y belleza',
  'salud-belleza': 'salud y belleza',
  salud: 'salud y belleza',
  belleza: 'salud y belleza',
  'health-beauty': 'salud y belleza',
  alimentos: 'alimentos',
  comida: 'alimentos',
  food: 'alimentos',
  servicios: 'servicios',
  servicio: 'servicios',
  services: 'servicios',
  hogar: 'hogar',
  home: 'hogar',
  restaurantes: 'restaurantes',
  restaurante: 'restaurantes',
  restaurants: 'restaurantes',
};

const normalizeSector = (value) => {
  const key = String(value || '').trim().toLowerCase();
  return sectorAliases[key] || key;
};

// =============================================
// PRODUCT FORM MODAL
// =============================================

const ProductFormModal = ({ product, categories, onSave, onClose }) => {
  const isEditing = !!product;
  const [form, setForm] = useState(
    isEditing
      ? {
          title: product.title,
          description: product.description,
          price: String(product.price),
          stock: String(product.stock),
          category: product.category,
          images: product.images || (product.imageUrl ? [{ preview: product.imageUrl, isExisting: true }] : []),
        }
      : { title: '', description: '', price: '', stock: '', category: '', images: [] }
  );

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newImages = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      isNew: true
    }));

    setForm(prev => ({
      ...prev,
      images: [...prev.images, ...newImages].slice(0, 5) // Limit to 5
    }));
  };

  const removeImage = (index) => {
    setForm(prev => {
      const newImages = [...prev.images];
      const removed = newImages.splice(index, 1)[0];
      if (removed.preview && removed.isNew) {
        URL.revokeObjectURL(removed.preview);
      }
      return { ...prev, images: newImages };
    });
  };

  const handleSubmit = () => {
    if (!form.title.trim() || !form.price || !form.category) return;
    onSave({
      ...form,
      price: parseFloat(form.price) || 0,
      stock: parseInt(form.stock, 10) || 0,
    });
  };

  return (
    <Modal
      title={isEditing ? 'Editar Producto' : 'Agregar Producto'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="accent" onClick={handleSubmit}>
            {isEditing ? 'Guardar Cambios' : 'Crear Producto'}
          </Button>
        </>
      }
    >
      <div className="entre-form-group">
        <label className="entre-form-label">Nombre del producto *</label>
        <input className="entre-form-input" type="text" placeholder="Ej: Crema Hidratante Bio"
          value={form.title} onChange={(e) => handleChange('title', e.target.value)} />
      </div>

      <div className="entre-form-group">
        <label className="entre-form-label">Descripción</label>
        <textarea className="entre-form-textarea" placeholder="Describe tu producto o servicio..."
          value={form.description} onChange={(e) => handleChange('description', e.target.value)} />
      </div>

      <div className="entre-form-row">
        <div className="entre-form-group">
          <label className="entre-form-label">Precio (COP) *</label>
          <input className="entre-form-input" type="number" min="0" step="0.01" placeholder="0.00"
            value={form.price} onChange={(e) => handleChange('price', e.target.value)} />
        </div>
        <div className="entre-form-group">
          <label className="entre-form-label">Stock disponible</label>
          <input className="entre-form-input" type="number" min="0" placeholder="0"
            value={form.stock} onChange={(e) => handleChange('stock', e.target.value)} />
        </div>
      </div>

      <div className="entre-form-group">
        <label className="entre-form-label">Categoría *</label>
        <select className="entre-form-select" value={form.category}
          onChange={(e) => handleChange('category', e.target.value)}>
          <option value="">Seleccionar categoría</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="entre-form-group">
        <label className="entre-form-label">Imágenes del producto *</label>
        <div 
          className="entre-file-upload-zone"
          onClick={() => document.getElementById('product-images-input').click()}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('dragover'); }}
          onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('dragover'); }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove('dragover');
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              handleFileChange({ target: { files: e.dataTransfer.files } });
            }
          }}
        >
          <input 
            id="product-images-input" 
            type="file" 
            multiple 
            accept="image/*" 
            onChange={handleFileChange} 
            style={{ display: 'none' }} 
          />
          <div className="entre-upload-content">
            <ImageIcon size={32} />
            <p>Haz clic o arrastra imágenes aquí</p>
            <span>Se recomienda 800x800px. La primera será la principal.</span>
          </div>
        </div>

        {form.images && form.images.length > 0 && (
          <div className="entre-images-preview-grid">
            {form.images.map((img, index) => (
              <div key={index} className={`entre-img-preview-item ${index === 0 ? 'is-primary' : ''}`}>
                <img src={img.preview} alt={`Preview ${index}`} />
                {index === 0 && <span className="entre-img-badge">Principal</span>}
                <button 
                  type="button" 
                  className="entre-img-remove" 
                  onClick={() => removeImage(index)}
                  title="Eliminar imagen"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="entre-form-hint">Sube una o varias fotos desde tu dispositivo. Máximo 5 fotos.</p>
      </div>
    </Modal>
  );
};

// =============================================
// BUSINESS FORM MODAL
// =============================================

const BusinessFormModal = ({ business, onSave, onClose }) => {
  const isEditing = !!business;
  const isInitialSetup = !business;
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: business?.name || '',
    sector: normalizeSector(business?.sector || ''),
    description: business?.description || '',
    address: business?.address || '',
    phone: business?.phone || '',
    whatsapp: business?.whatsapp || '',
    email: business?.email || '',
    instagram: business?.socialMedia?.instagram || '',
    facebook: business?.socialMedia?.facebook || '',
    tiktok: business?.socialMedia?.tiktok || '',
    logo: business?.imageUrl ? [{ preview: business.imageUrl, isExisting: true }] : [],
  });

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleLogoChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const [file] = files;

    setForm((prev) => {
      const existing = prev.logo?.[0];
      if (existing?.isNew && existing.preview) {
        URL.revokeObjectURL(existing.preview);
      }
      return {
        ...prev,
        logo: [{ file, preview: URL.createObjectURL(file), isNew: true }],
      };
    });
  };

  const removeLogo = () => {
    setForm((prev) => {
      const current = prev.logo?.[0];
      if (current?.isNew && current.preview) {
        URL.revokeObjectURL(current.preview);
      }
      return { ...prev, logo: [] };
    });
  };

  const handleSubmit = () => {
    setFormError('');
    const hasName = !!form.name.trim();
    const hasCategory = !!form.sector.trim();
    const hasEmail = !!form.email.trim();
    const whatsappDigits = String(form.whatsapp || '').replace(/\D/g, '');
    const isValidWhatsapp = whatsappDigits.length === 10 && whatsappDigits.startsWith('3');
    const hasPhone = !!(form.phone.trim() || form.whatsapp.trim());

    if (!hasName || !hasCategory || !hasEmail || !hasPhone) {
      setFormError('Completa nombre, sector, correo y al menos un número de contacto.');
      return;
    }

    if (form.whatsapp.trim() && !isValidWhatsapp) {
      setFormError('El WhatsApp debe comenzar con 3 y tener exactamente 10 dígitos.');
      return;
    }

    onSave({
      name: form.name.trim(),
      sector: normalizeSector(form.sector),
      description: form.description,
      address: form.address,
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim(),
      email: form.email.trim(),
      socialMedia: {
        instagram: form.instagram,
        facebook: form.facebook,
        tiktok: form.tiktok,
      },
      logo: form.logo,
      imageUrl: form.logo?.[0]?.preview || '',
    });
  };

  return (
    <Modal
      title={isEditing ? 'Editar Información del Negocio' : 'Crear mi negocio'}
      onClose={onClose}
      canClose={!isInitialSetup}
      footer={
        <>
          {!isInitialSetup && (
            <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          )}
          <Button variant="accent" onClick={handleSubmit}>
            {isEditing ? 'Guardar Cambios' : 'Crear Negocio'}
          </Button>
        </>
      }
    >
      {isInitialSetup && (
        <p className="entre-form-hint" style={{ marginBottom: '1rem' }}>
          Completa los datos para crear tu negocio y continuar.
        </p>
      )}
      {formError && (
        <p className="entre-form-hint" style={{ color: '#dc2626', marginBottom: '1rem' }}>
          {formError}
        </p>
      )}
      <div className="entre-form-row">
        <div className="entre-form-group">
          <label className="entre-form-label">Nombre del negocio *</label>
          <input className="entre-form-input" type="text" placeholder="Mi Negocio"
            value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
        </div>
        <div className="entre-form-group">
          <label className="entre-form-label">Sector económico *</label>
          <select className="entre-form-select" value={form.sector}
            onChange={(e) => handleChange('sector', e.target.value)}>
            <option value="">Seleccionar sector</option>
            <option value="moda">Moda</option>
            <option value="salud y belleza">Salud y Belleza</option>
            <option value="alimentos">Alimentos</option>
            <option value="servicios">Servicios</option>
            <option value="hogar">Hogar</option>
            <option value="restaurantes">Restaurantes</option>
          </select>
        </div>
      </div>

      <div className="entre-form-group">
        <label className="entre-form-label">Descripción del negocio</label>
        <textarea className="entre-form-textarea" placeholder="Describe tu emprendimiento..."
          value={form.description} onChange={(e) => handleChange('description', e.target.value)} />
      </div>

      <div className="entre-form-row">
        <div className="entre-form-group">
          <label className="entre-form-label">Teléfono</label>
          <input className="entre-form-input" type="tel" placeholder="+57 300 123 4567"
            value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} />
        </div>
        <div className="entre-form-group">
          <label className="entre-form-label">WhatsApp</label>
          <input className="entre-form-input" type="tel" placeholder="+57 300 123 4567"
            value={form.whatsapp} onChange={(e) => handleChange('whatsapp', e.target.value)} />
        </div>
      </div>

      <div className="entre-form-group">
        <label className="entre-form-label">Correo electrónico *</label>
        <input className="entre-form-input" type="email" placeholder="contacto@minegocio.com"
          value={form.email} onChange={(e) => handleChange('email', e.target.value)} />
      </div>

      <div className="entre-form-group">
        <label className="entre-form-label">Instagram</label>
        <input className="entre-form-input" type="text" placeholder="@minegocio"
          value={form.instagram} onChange={(e) => handleChange('instagram', e.target.value)} />
      </div>
      <div className="entre-form-row">
        <div className="entre-form-group">
          <label className="entre-form-label">Facebook</label>
          <input className="entre-form-input" type="text" placeholder="MiNegocioOficial"
            value={form.facebook} onChange={(e) => handleChange('facebook', e.target.value)} />
        </div>
        <div className="entre-form-group">
          <label className="entre-form-label">TikTok</label>
          <input className="entre-form-input" type="text" placeholder="@minegocio"
            value={form.tiktok} onChange={(e) => handleChange('tiktok', e.target.value)} />
        </div>
      </div>

      <div className="entre-form-group">
        <label className="entre-form-label">Imagen / Logo del negocio</label>
        <div
          className="entre-file-upload-zone"
          onClick={() => document.getElementById('business-logo-input').click()}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('dragover'); }}
          onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('dragover'); }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove('dragover');
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              handleLogoChange({ target: { files: e.dataTransfer.files } });
            }
          }}
        >
          <input
            id="business-logo-input"
            type="file"
            accept="image/*"
            onChange={handleLogoChange}
            style={{ display: 'none' }}
          />
          <div className="entre-upload-content">
            <ImageIcon size={32} />
            <p>Haz clic o arrastra el logo aquí</p>
            <span>Se recomienda 800x800px. Formatos JPG, PNG o WEBP.</span>
          </div>
        </div>

        {form.logo && form.logo.length > 0 && (
          <div className="entre-images-preview-grid" style={{ marginTop: '1rem', maxWidth: '160px' }}>
            <div className="entre-img-preview-item is-primary">
              <img src={form.logo[0].preview} alt="Logo del negocio" />
              <span className="entre-img-badge">Logo</span>
              <button
                type="button"
                className="entre-img-remove"
                onClick={removeLogo}
                title="Eliminar logo"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}
        <p className="entre-form-hint">Sube una imagen desde tu dispositivo para el logo de tu negocio.</p>
      </div>
    </Modal>
  );
};

// =============================================
// MAIN DASHBOARD COMPONENT
// =============================================

const EntrepreneurDashboard = () => {
  const { currentUser, addToast } = useAppContext();
  const isMerchantRole = (role) => ['comerciante', 'emprendedor', 'Entrepreneur'].includes(role);

  const [business, setBusiness] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('products');
  const [searchTerm, setSearchTerm] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('');
  const [productStatusFilter, setProductStatusFilter] = useState('all');

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showBusinessModal, setShowBusinessModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadDashboardData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const [businessData, productsData, categoriesData] = await Promise.all([
        getMyBusiness(),
        getProductsBySeller(currentUser.id),
        getCategories(),
      ]);
      const hasBusiness = !!(businessData && (businessData.id != null || (businessData.name && businessData.name.trim())));
      setBusiness(hasBusiness ? businessData : null);
      if (!hasBusiness) {
        setShowBusinessModal(true);
        setActiveTab('business');
      }
      setProducts(productsData.map((p) => ({ ...p, isActive: p.isActive !== false })));
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error cargando datos del emprendedor:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUser]);

  // ---- PRODUCT HANDLERS ----
  const handleSaveProduct = async (formData) => {
    if (!editingProduct && (!formData.images || !formData.images.some((img) => img?.file))) {
      addToast('Debes subir al menos una imagen para crear el producto.', 'error', 5000);
      return;
    }

    // Para la UI, usamos la primera imagen como imageUrl
    const imageUrl = formData.images && formData.images.length > 0 
      ? formData.images[0].preview 
      : null;
    
    const productToSave = { ...formData, imageUrl };

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          ...productToSave,
          sellerId: currentUser.id,
          businessId: editingProduct.businessId,
          isActive: editingProduct.isActive,
          images: formData.images,
        });

        await loadDashboardData();
        addToast('Producto actualizado correctamente.', 'success');
      } else {
        await createProduct({ ...productToSave, sellerId: currentUser.id, isActive: true });
        await loadDashboardData();
        addToast('Producto creado correctamente.', 'success');
      }

      setShowProductModal(false);
      setEditingProduct(null);
    } catch (error) {
      addToast(error?.message || 'No se pudo guardar el producto.', 'error', 5000);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowProductModal(true);
  };

  const handleDeleteProduct = async () => {
    if (!confirmDelete) return;
    await deleteProduct(confirmDelete.id);
    setProducts((prev) => prev.filter((p) => p.id !== confirmDelete.id));
    setConfirmDelete(null);
  };

  const handleToggleProduct = (productId) => {
    setProducts((prev) => prev.map((p) => p.id === productId ? { ...p, isActive: !p.isActive } : p));
  };

  // ---- BUSINESS HANDLERS ----
  const handleSaveBusiness = async (formData) => {
    try {
      if (business) {
        await updateBusiness(business.id, formData);
        setBusiness((prev) => ({ ...prev, ...formData }));
        addToast('Información del negocio actualizada.', 'success');
      } else {
        const createdBusiness = await createMyBusiness(formData);
        setBusiness(createdBusiness || {
          ...formData,
          id: Date.now(),
          socialMedia: formData.socialMedia || { instagram: '', facebook: '', tiktok: '' },
        });
        addToast('Negocio creado exitosamente.', 'success');
      }
      setShowBusinessModal(false);
    } catch (error) {
      addToast(error?.message || 'No se pudo guardar el negocio.', 'error', 5000);
    }
  };

  // ---- FILTER & STATS ----
  const filteredProducts = products.filter((p) => {
    const matchesText = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = productCategoryFilter ? p.category === productCategoryFilter : true;
    const matchesStatus = productStatusFilter === 'all'
      ? true
      : productStatusFilter === 'active'
      ? p.isActive
      : !p.isActive;
    return matchesText && matchesCategory && matchesStatus;
  });
  const activeCount = products.filter((p) => p.isActive).length;
  const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;

  // ---- GUARDS ----
  if (!currentUser || !isMerchantRole(currentUser.role)) {
    return (
      <div className="container entre-empty-state" style={{ paddingTop: '6rem' }}>
        <AlertCircle size={56} />
        <h3>Acceso restringido</h3>
        <p>
          Debes iniciar sesión como emprendedor para acceder a este panel.{' '}
          <Link to="/login?next=/entrepreneur">Iniciar sesión</Link>
          {import.meta.env.DEV && (
            <> o el modo demo en el menú de usuario (solo desarrollo).</>
          )}
          .
        </p>
      </div>
    );
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  // ---- RENDER ----
  return (
    <div className="entre-dashboard container">
      {/* ======= TOP: Business Overview + Stats ======= */}
      <div className="entre-overview">
        <div className="entre-business-card">
          {business?.imageUrl ? (
            <img src={business.imageUrl} alt={business.name} className="entre-business-avatar" />
          ) : (
            <div className="entre-business-avatar-placeholder"><Store size={32} /></div>
          )}
          <div className="entre-business-info">
            <h1 className="entre-business-name">
              {business?.name || 'Mi Negocio'}
              {business && (
                <span className={`entre-status-badge ${business.isActive ? 'active' : 'inactive'}`}>
                  {business.isActive ? 'Público' : 'Oculto'}
                </span>
              )}
            </h1>
            <p className="entre-business-sector">{sectorLabels[business?.sector] || 'Sin sector'}</p>
            {business?.address && (
              <p className="entre-business-address"><MapPin size={14} /> {business.address}</p>
            )}
            <div className="entre-business-quick-contact">
              {business?.whatsapp && <span title="WhatsApp"><Phone size={14} /></span>}
              {business?.email && <span title="Email"><Mail size={14} /></span>}
              {business?.socialMedia?.instagram && <span title="Instagram"><Instagram size={14} /></span>}
            </div>
          </div>
          <Button variant="secondary" size="sm" className="entre-edit-btn" onClick={() => setShowBusinessModal(true)}>
            <Pencil size={14} /> Editar
          </Button>
        </div>

        <div className="entre-stats-row">
          <div className="entre-stat-card">
            <div className="entre-stat-value accent">{products.length}</div>
            <div className="entre-stat-label">Total Productos</div>
          </div>
          <div className="entre-stat-card">
            <div className="entre-stat-value green">{activeCount}</div>
            <div className="entre-stat-label">Públicos (Visibles)</div>
          </div>
          <div className="entre-stat-card">
            <div className="entre-stat-value blue">{totalStock}</div>
            <div className="entre-stat-label">Uds. Inventario</div>
          </div>
          <div className={`entre-stat-card ${lowStockCount > 0 ? 'alert' : ''}`}>
            <div className="entre-stat-value orange">{lowStockCount}</div>
            <div className="entre-stat-label">Alertas de Stock</div>
          </div>
        </div>
      </div>

      {/* ======= TABS ======= */}
      <div className="entre-tabs">
        <button className={`entre-tab-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
          <Package size={18} /> Mis Productos
        </button>
        <button className={`entre-tab-btn ${activeTab === 'business' ? 'active' : ''}`} onClick={() => setActiveTab('business')}>
          <Store size={18} /> Mi Negocio
        </button>
      </div>

      {/* ======= TAB: PRODUCTS ======= */}
      {activeTab === 'products' && (
        <div>
          <div className="entre-products-toolbar">
            <div className="entre-products-toolbar-left">
              <div className="entre-products-search">
                <SearchBar value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  onSubmit={(e) => e.preventDefault()} placeholder="Buscar en mis productos..." isLocalSearch={true} />
              </div>
              <div className="entre-products-filters">
                <select
                  className="entre-filter-select"
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  aria-label="Filtrar por categoría"
                >
                  <option value="">Todas las categorías</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <select
                  className="entre-filter-select"
                  value={productStatusFilter}
                  onChange={(e) => setProductStatusFilter(e.target.value)}
                  aria-label="Filtrar por estado"
                >
                  <option value="all">Todos</option>
                  <option value="active">Activos</option>
                  <option value="hidden">Ocultos</option>
                </select>
              </div>
              <span className="text-sm text-muted" style={{ whiteSpace: 'nowrap' }}>
                {filteredProducts.length} producto{filteredProducts.length !== 1 ? 's' : ''}
              </span>
            </div>
            <Button variant="accent" onClick={() => { setEditingProduct(null); setShowProductModal(true); }}>
              <Plus size={18} /> Agregar Producto
            </Button>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="entre-products-grid">
              {filteredProducts.map((product) => {
                const stockClass = product.stock === 0 ? 'no-stock' : product.stock <= 5 ? 'low-stock' : 'in-stock';
                const stockLabel = product.stock === 0 ? 'Agotado' : product.stock <= 5 ? `${product.stock} uds (bajo)` : `${product.stock} uds`;

                return (
                  <div key={product.id} className={`entre-product-card ${!product.isActive ? 'inactive' : ''}`}>
                    <div className="entre-product-card-top">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.title} className="entre-product-img" />
                      ) : (
                        <div className="entre-product-img-placeholder"><ImageIcon size={28} /></div>
                      )}
                      <div className="entre-product-info">
                        <h4 className="entre-product-title">{product.title}</h4>
                        <p className="entre-product-desc">{product.description}</p>
                        <div className="entre-product-meta">
                          <span className="entre-product-price">
                            ${product.price.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                          </span>
                          <span className={`entre-product-stock ${stockClass}`}>{stockLabel}</span>
                        </div>
                      </div>
                    </div>

                    <div className="entre-product-card-actions">
                      <button onClick={() => handleEditProduct(product)}><Pencil size={14} /> Editar</button>
                      <button onClick={() => handleToggleProduct(product.id)}>
                        {product.isActive ? <><EyeOff size={14} /> Ocultar</> : <><Eye size={14} /> Mostrar</>}
                      </button>
                      <button className="delete-action" onClick={() => setConfirmDelete(product)}>
                        <Trash2 size={14} /> Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="entre-empty-state">
              <PackageOpen size={64} />
              <h3>{searchTerm ? 'Sin resultados' : 'Aún no tienes productos'}</h3>
              <p>{searchTerm ? 'Intenta buscar con otras palabras.' : 'Agrega tu primer producto para que los clientes lo vean en la vitrina.'}</p>
              {!searchTerm && (
                <Button variant="accent" onClick={() => { setEditingProduct(null); setShowProductModal(true); }}>
                  <Plus size={18} /> Agregar Producto
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ======= TAB: BUSINESS INFO ======= */}
      {activeTab === 'business' && (
        <div>
          {business ? (
            <>
              <div className="entre-business-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div>
                    <h2 className="entre-section-title">Información General</h2>
                    <p className="entre-section-subtitle">Datos principales de tu negocio visibles en la vitrina pública.</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setShowBusinessModal(true)}>
                    <Pencil size={14} /> Editar
                  </Button>
                </div>
                <div className="entre-info-grid">
                  <div className="entre-info-item">
                    <span className="entre-info-label">Nombre</span>
                    <span className="entre-info-value">{business.name}</span>
                  </div>
                  <div className="entre-info-item">
                    <span className="entre-info-label">Sector Económico</span>
                    <span className="entre-info-value">{sectorLabels[business.sector] || 'No definido'}</span>
                  </div>
                  <div className="entre-info-item full-width">
                    <span className="entre-info-label">Descripción</span>
                    <span className="entre-info-value">{business.description || 'Sin descripción'}</span>
                  </div>
                </div>
              </div>

              <div className="entre-business-section">
                <h2 className="entre-section-title">Contacto</h2>
                <p className="entre-section-subtitle">Así pueden comunicarse contigo los clientes.</p>
                <div className="entre-info-grid">
                  <div className="entre-info-item">
                    <span className="entre-info-label">Telefono/WhatsApp</span>
                    <span className="entre-info-value">{business.whatsapp || 'No definido'}</span>
                  </div>
                  <div className="entre-info-item">
                    <span className="entre-info-label">Correo electrónico</span>
                    <span className="entre-info-value">
                      <Mail size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                      {business.email || 'No definido'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="entre-business-section">
                <h2 className="entre-section-title">Redes Sociales</h2>
                <p className="entre-section-subtitle">Tus perfiles conectados a la vitrina.</p>
                <div className="entre-social-list">
                  {business.socialMedia?.instagram && (
                    <div className="entre-social-item"><Instagram size={18} /> {business.socialMedia.instagram}</div>
                  )}
                  {business.socialMedia?.facebook && (
                    <div className="entre-social-item"><Facebook size={18} /> {business.socialMedia.facebook}</div>
                  )}
                  {business.socialMedia?.tiktok && (
                    <div className="entre-social-item"><TrendingUp size={18} /> {business.socialMedia.tiktok}</div>
                  )}
                  {!business.socialMedia?.instagram && !business.socialMedia?.facebook && !business.socialMedia?.tiktok && (
                    <p className="text-muted text-sm">No tienes redes sociales configuradas.</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="entre-empty-state">
              <Store size={64} />
              <h3>No hay información del negocio</h3>
              <p>Configura la información de tu emprendimiento para que sea visible en la vitrina.</p>
              <Button variant="accent" onClick={() => setShowBusinessModal(true)}>
                <Pencil size={14} /> Configurar Negocio
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ======= MODALS ======= */}
      {showProductModal && (
        <ProductFormModal product={editingProduct} categories={categories}
          onSave={handleSaveProduct} onClose={() => { setShowProductModal(false); setEditingProduct(null); }} />
      )}
      {showBusinessModal && (
        <BusinessFormModal business={business} onSave={handleSaveBusiness}
          onClose={() => setShowBusinessModal(false)} />
      )}
      {confirmDelete && (
        <ConfirmModal itemName={confirmDelete.title}
          onConfirm={handleDeleteProduct} onCancel={() => setConfirmDelete(null)} />
      )}
    </div>
  );
};

export default EntrepreneurDashboard;