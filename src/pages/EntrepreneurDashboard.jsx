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
  updateProductStatus,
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
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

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

  const handleSubmit = async () => {
    setFormError('');
    if (!form.title.trim() || !form.price || !form.category) {
      setFormError('Completa el nombre, el precio y la categoría.');
      return;
    }
    if (!isEditing && (!form.images || !form.images.some((img) => img?.file))) {
      setFormError('Debes subir al menos una imagen para crear el producto.');
      return;
    }

    setLoading(true);
    try {
      await onSave({
        ...form,
        price: parseFloat(form.price) || 0,
        stock: parseInt(form.stock, 10) || 0,
      });
    } catch (error) {
      setFormError(error?.message || 'No se pudo guardar el producto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEditing ? 'Editar Producto' : 'Agregar Producto'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>Cancelar</Button>
          <Button variant="accent" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Crear Producto')}
          </Button>
        </>
      }
    >
      {formError ? (
        <div className="entre-form-alert" role="alert" aria-live="polite" style={{ marginBottom: '1rem' }}>
          <div className="entre-form-alert-header">
            <AlertCircle size={18} />
            <span>{formError}</span>
          </div>
        </div>
      ) : null}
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
  const [formErrors, setFormErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: business?.name || '',
    sector: normalizeSector(business?.sector || ''),
    description: business?.description || '',
    address: business?.address || '',
    whatsapp: business?.whatsapp || business?.phone || '',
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

  const handleSubmit = async () => {
    setFormErrors([]);
    const hasName = !!form.name.trim();
    const hasCategory = !!form.sector.trim();
    const hasEmail = !!form.email.trim();
    const hasLogo = !!(form.logo && form.logo.length > 0);
    const isValidEmail = form.email.includes('@');
    const whatsappDigits = String(form.whatsapp || '').replace(/\D/g, '');
    const isValidWhatsapp = whatsappDigits.length === 10 && whatsappDigits.startsWith('3');
    const hasWhatsapp = !!form.whatsapp.trim();
    const nextErrors = [];

    if (!hasName || !hasCategory || !hasEmail || !hasWhatsapp) {
      nextErrors.push('Completa nombre, sector, correo y WhatsApp.');
    }

    if (!hasLogo) {
      nextErrors.push('Debes subir una foto o logo del negocio.');
    }

    if (!isValidEmail) {
      nextErrors.push('El correo debe contener un @.');
    }

    if (form.whatsapp.trim() && !isValidWhatsapp) {
      nextErrors.push('El WhatsApp debe comenzar por 3 y tener exactamente 10 dígitos.');
    }

    if (nextErrors.length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      await onSave({
        name: form.name.trim(),
        sector: normalizeSector(form.sector),
        description: form.description,
        address: form.address,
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
    } catch (error) {
      setFormErrors([error?.message || 'No se pudo guardar el negocio.']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEditing ? 'Editar Información del Negocio' : 'Crear mi negocio'}
      onClose={onClose}
      canClose={!isInitialSetup}
      footer={
        <>
          {!isInitialSetup && (
            <Button variant="secondary" onClick={onClose} disabled={loading}>Cancelar</Button>
          )}
          <Button variant="accent" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Crear Negocio')}
          </Button>
        </>
      }
    >
      {isInitialSetup && (
        <p className="entre-form-hint" style={{ marginBottom: '1rem' }}>
          Completa los datos para crear tu negocio y continuar.
        </p>
      )}
      {formErrors.length > 0 && (
        <div className="entre-form-alert" role="alert" aria-live="polite">
          <div className="entre-form-alert-header">
            <AlertCircle size={18} />
            <span>Revisa estos datos antes de continuar</span>
          </div>
          <ul className="entre-form-alert-list">
            {formErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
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

      <div className="entre-form-group">
        <label className="entre-form-label">WhatsApp *</label>
        <input className="entre-form-input" type="tel" placeholder="3001234567"
          value={form.whatsapp} onChange={(e) => handleChange('whatsapp', e.target.value)} />
        <p className="entre-form-hint">Debe comenzar por 3 y tener 10 dígitos.</p>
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
        <label className="entre-form-label">Imagen / Logo del negocio *</label>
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
        <p className="entre-form-hint">Es obligatorio subir una foto o logo para crear o actualizar el negocio.</p>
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
  const [confirmVisibilityChange, setConfirmVisibilityChange] = useState(null);
  const [adminHiddenNotice, setAdminHiddenNotice] = useState(null);
  const [showBusinessSuspendedModal, setShowBusinessSuspendedModal] = useState(false);

  const getBusinessState = (businessData) => {
    const numericState = Number(businessData?.state);
    if (Number.isFinite(numericState)) return numericState === 1 ? 1 : 0;
    return businessData?.isActive === false ? 0 : 1;
  };

  const isBusinessSuspended = (businessData) => getBusinessState(businessData) === 0;

  const getProductState = (product) => {
    const numericState = Number(product?.state);
    return numericState === 1 ? 1 : 0;
  };

  const isProductActive = (product) => getProductState(product) === 1;
  const isProductBlockedByAdmin = (product) => Number(product?.disabledByAdmin) === 1 || product?.hiddenByAdmin === true;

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
      setShowBusinessSuspendedModal(hasBusiness ? isBusinessSuspended(businessData) : false);
      if (!hasBusiness) {
        setShowBusinessModal(true);
        setActiveTab('business');
      }
      setProducts(productsData.map((p) => {
        const state = getProductState(p);
        const blockedByAdmin = isProductBlockedByAdmin(p);
        return {
          ...p,
          state,
          isActive: state === 1,
          disabledByAdmin: blockedByAdmin ? 1 : 0,
          hiddenByAdmin: blockedByAdmin,
        };
      }));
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
      throw error;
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

  const requestToggleProductVisibility = (product) => {
    if (!isProductActive(product) && isProductBlockedByAdmin(product)) {
      setAdminHiddenNotice(product);
      return;
    }
    setConfirmVisibilityChange(product);
  };

  const handleConfirmToggleProductVisibility = async () => {
    if (!confirmVisibilityChange) return;
    const product = confirmVisibilityChange;
    const nextState = !isProductActive(product);

    try {
      await updateProductStatus(product.id, nextState);
      setProducts((prev) =>
        prev.map((p) => (
          p.id === product.id
            ? {
                ...p,
                isActive: nextState,
                state: nextState ? 1 : 0,
                disabledByAdmin: 0,
                hiddenByAdmin: false,
                visibilitySource: nextState ? null : 'merchant',
              }
            : p
        ))
      );
      addToast(
        nextState ? 'Producto visible en la vitrina.' : 'Producto oculto de la vitrina.',
        'success'
      );
    } catch (error) {
      addToast(error?.message || 'No se pudo actualizar la visibilidad del producto.', 'error', 5000);
    } finally {
      setConfirmVisibilityChange(null);
    }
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
      throw error;
    }
  };

  // ---- FILTER & STATS ----
  const filteredProducts = products.filter((p) => {
    const matchesText = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = productCategoryFilter ? p.category === productCategoryFilter : true;
    const productIsActive = isProductActive(p);
    const matchesStatus = productStatusFilter === 'all'
      ? true
      : productStatusFilter === 'active'
      ? productIsActive
      : !productIsActive;
    return matchesText && matchesCategory && matchesStatus;
  });
  const activeCount = products.filter((p) => isProductActive(p)).length;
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
          <Link to="/iniciar-sesion?next=/emprendedor">Iniciar sesión</Link>.
        </p>
      </div>
    );
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  // ---- RENDER ----
  const businessIsSuspended = isBusinessSuspended(business);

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
                <span className={`entre-status-badge ${businessIsSuspended ? 'inactive' : 'active'}`}>
                  {businessIsSuspended ? 'Suspendido' : 'Público'}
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
                const productIsActive = isProductActive(product);
                const productBlockedByAdmin = isProductBlockedByAdmin(product);
                const stockClass = product.stock === 0 ? 'no-stock' : product.stock <= 5 ? 'low-stock' : 'in-stock';
                const stockLabel = product.stock === 0 ? 'Agotado' : product.stock <= 5 ? `${product.stock} uds (bajo)` : `${product.stock} uds`;

                return (
                  <div key={product.id} className={`entre-product-card ${!productIsActive ? 'inactive' : ''}`}>
                    <div className="entre-product-status-row">
                      {!productIsActive && (
                        <span className={`entre-status-badge ${productBlockedByAdmin ? 'inactive' : 'active'}`}>
                          {productBlockedByAdmin ? 'Oculto por administrador' : 'Oculto por ti'}
                        </span>
                      )}
                    </div>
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
                      <button onClick={() => requestToggleProductVisibility(product)}>
                        {productIsActive
                          ? <><EyeOff size={14} /> Ocultar</>
                          : productBlockedByAdmin
                            ? <><Eye size={14} /> Bloqueado</>
                            : <><Eye size={14} /> Mostrar</>}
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
                    <span className="entre-info-label">WhatsApp</span>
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
      {confirmVisibilityChange && (
        <Modal
          title={confirmVisibilityChange.isActive ? 'Ocultar producto' : 'Mostrar producto'}
          onClose={() => setConfirmVisibilityChange(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setConfirmVisibilityChange(null)}>
                Cancelar
              </Button>
              <Button variant="accent" onClick={handleConfirmToggleProductVisibility}>
                {confirmVisibilityChange.isActive ? 'Si, ocultar' : 'Si, mostrar'}
              </Button>
            </>
          }
        >
          <p className="entre-confirm-text">
            {confirmVisibilityChange.isActive
              ? <>¿Estás seguro de ocultar <strong>{confirmVisibilityChange.title}</strong> de la vitrina?</>
              : <>¿Estás seguro de mostrar <strong>{confirmVisibilityChange.title}</strong> en la vitrina?</>}
          </p>
        </Modal>
      )}
      {adminHiddenNotice && (
        <Modal
          title="Producto ocultado por un administrador"
          onClose={() => setAdminHiddenNotice(null)}
          footer={
            <Button variant="accent" onClick={() => setAdminHiddenNotice(null)}>
              Entendido
            </Button>
          }
        >
          <p className="entre-confirm-text">
            <strong>{adminHiddenNotice.title}</strong> fue ocultado por un administrador.
            No puedes volver a mostrarlo desde tu panel. Debes comunicarte con el administrador para resolverlo.
          </p>
        </Modal>
      )}
      {showBusinessSuspendedModal && businessIsSuspended && (
        <Modal
          title="Negocio suspendido"
          onClose={() => setShowBusinessSuspendedModal(false)}
          footer={
            <Button variant="accent" onClick={() => setShowBusinessSuspendedModal(false)}>
              Entendido
            </Button>
          }
        >
          <p className="entre-confirm-text">
            Tu negocio está <strong>suspendido</strong> y no se muestra en la vitrina pública.
            Para reactivarlo, comunícate con un administrador.
          </p>
        </Modal>
      )}
    </div>
  );
};

export default EntrepreneurDashboard;