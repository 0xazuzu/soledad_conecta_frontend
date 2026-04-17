import { useAppContext } from '../context/AppContext';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../components/UI/SearchBar';
import Button from '../components/UI/Button';
import {
  getProductsAdmin,
  getUsers,
  getBusinesses,
  getPqrs,
  getPqrsAdmin,
  createUser,
  normalizeUser,
  updateUser,
  updateAdminProductStatus,
  updateBusinessStatus,
  toggleUserStatus,
} from '../services/api';
import {
  Package,
  Users,
  Briefcase,
  Power,
  Activity,
  X,
  Pencil,
  BarChart3,
  UserPlus,
  MessageSquare,
  Eye,
} from 'lucide-react';
import Skeleton from '../components/UI/Skeleton';
import './AdminDashboard.css';

// =============================================
// MODAL COMPONENTS
// =============================================

const Modal = ({ title, onClose, children, footer }) => (
  <div className="admin-modal-backdrop" onClick={onClose}>
    <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
      <div className="admin-modal-header">
        <h3 className="admin-modal-title">{title}</h3>
        <button className="admin-modal-close" onClick={onClose}><X size={20} /></button>
      </div>
      <div className="admin-modal-body">{children}</div>
      {footer && <div className="admin-modal-footer">{footer}</div>}
    </div>
  </div>
);

// --- User Form Modal ---
const UserFormModal = ({ user, onSave, onClose }) => {
  const isEditing = !!user;
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: user?.role === 'administrador' ? 'Administrador' : 'Comerciante',
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Por favor completa el nombre.');
      return;
    }
    if (!form.email.trim()) {
      setFormError('Por favor completa el correo.');
      return;
    }
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!validEmail) {
      setFormError('Ingresa un correo valido.');
      return;
    }
    
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } catch (error) {
      setFormError(error?.message || 'Ocurrió un error. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEditing ? 'Editar Usuario' : 'Crear Usuario'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="accent" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Guardando datos...' : (isEditing ? 'Guardar Cambios' : 'Crear Usuario')}
          </Button>
        </>
      }
    >
      {formError ? (
        <div style={{
          marginBottom: '1rem',
          padding: '0.9rem 1rem',
          borderRadius: '0.75rem',
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          color: '#b91c1c',
          fontSize: '0.95rem',
          lineHeight: 1.5,
        }} role="alert" aria-live="polite">
          {formError}
        </div>
      ) : null}
      <div className="admin-form-group">
        <label className="admin-form-label">Nombre completo *</label>
        <input className="admin-form-input" type="text" placeholder="Ej: María García"
          value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
      </div>

      <div className="admin-form-group">
        <label className="admin-form-label">Correo electrónico *</label>
        <input
          className="admin-form-input"
          type="email"
          placeholder="Ej: maria@correo.com"
          value={form.email}
          onChange={(e) => handleChange('email', e.target.value)}
        />
      </div>

      <div className="admin-form-group">
        <label className="admin-form-label">Teléfono</label>
        <input
          className="admin-form-input"
          type="tel"
          placeholder="Ej: 3001234567"
          value={form.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
        />
      </div>

      <div className="admin-form-group">
        <label className="admin-form-label">Rol</label>
        <select className="admin-form-select" value={form.role}
          onChange={(e) => handleChange('role', e.target.value)}>
          <option value="Comerciante">Comerciante</option>
          <option value="Administrador">Administrador</option>
        </select>
        <p className="admin-form-hint">
          {isEditing
            ? 'Cambiar el rol afecta los permisos del usuario.'
            : 'Los emprendedores podrán gestionar su microtienda.'}
        </p>
      </div>

    </Modal>
  );
};

const PqrsDetailModal = ({ pqrs, onClose }) => {
  if (!pqrs) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'Sin fecha';
    try {
      return new Date(dateString).toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      'Petición': '#3b82f6',
      'Queja': '#ef4444',
      'Reclamo': '#f59e0b',
      'Sugerencia': '#10b981',
    };
    return colors[type] || '#6b7280';
  };

  return (
    <Modal
      title={`PQR #${pqrs.id}`}
      onClose={onClose}
      footer={<Button variant="secondary" onClick={onClose}>Cerrar</Button>}
    >
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {/* Tipo con color */}
        <div style={{
          padding: '1rem',
          backgroundColor: getTypeColor(pqrs.type) + '15',
          borderLeft: `4px solid ${getTypeColor(pqrs.type)}`,
          borderRadius: '0.5rem',
        }}>
          <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Tipo</label>
          <p style={{ fontSize: '1rem', fontWeight: '600', color: getTypeColor(pqrs.type), margin: 0 }}>{pqrs.type || 'No definido'}</p>
        </div>

        {/* Grid 2 columnas */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {/* Correo */}
          <div className="admin-form-group">
            <label className="admin-form-label">Correo Electrónico</label>
            <p style={{ fontSize: '0.95rem', color: '#3b82f6', wordBreak: 'break-all' }}>{pqrs.email || 'Sin correo'}</p>
          </div>

          {/* Estado */}
          <div className="admin-form-group">
            <label className="admin-form-label">Estado</label>
            <span className={`status-badge ${(pqrs.status || '').toLowerCase().includes('recibida') ? 'inactive' : 'active'}`}
              style={{ display: 'inline-block' }}>
              {pqrs.status || 'Pendiente'}
            </span>
          </div>
        </div>

        {/* Fecha */}
        <div className="admin-form-group">
          <label className="admin-form-label">Fecha de Registro</label>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>{formatDate(pqrs.date)}</p>
        </div>

        {/* Descripción completa */}
        <div className="admin-form-group">
          <label className="admin-form-label">Descripción Detallada</label>
          <div style={{
            backgroundColor: 'var(--bg-color)',
            padding: '1rem',
            borderRadius: '0.5rem',
            border: '1px solid var(--border-color)',
            lineHeight: '1.6',
            whiteSpace: 'pre-wrap',
            wordWrap: 'break-word',
            color: 'var(--text-primary)',
            fontSize: '0.95rem',
            maxHeight: '300px',
            overflow: 'auto',
          }}>
            {pqrs.description || 'Sin descripción'}
          </div>
        </div>
      </div>
    </Modal>
  );
};

// =============================================
// MAIN ADMIN DASHBOARD
// =============================================

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');
  const { addToast } = useAppContext();
const [searchTerm, setSearchTerm] = useState('');

// Paginación y búsqueda de productos
const [productSearch, setProductSearch] = useState('');
const [currentPage, setCurrentPage] = useState(1);
const [businessSearch, setBusinessSearch] = useState('');
const [businessPage, setBusinessPage] = useState(1);
const [userSearch, setUserSearch] = useState('');
const [userPage, setUserPage] = useState(1);
const [userStateFilter, setUserStateFilter] = useState('all'); // 'all', 'active', 'inactive'
const [pqrsSearch, setPqrsSearch] = useState('');
const [pqrsPage, setPqrsPage] = useState(1);
const ITEMS_PER_PAGE = 10;
  // Data states
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [pqrsItems, setPqrsItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Función helper para obtener el tooltip del estado del producto
  const getProductStatusTooltip = (product) => {
    if (product.isActive) {
      return 'Producto activo';
    }
    if (product.disabledByAdmin) {
      return 'Deshabilitado por un administrador';
    }
    return 'Deshabilitado por el dueño del negocio';
  };

  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [confirmStatusChange, setConfirmStatusChange] = useState(null); // { type: 'product'|'business'|'user', item }
  const [selectedPqrs, setSelectedPqrs] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsData, usersData, businessData, pqrsData] = await Promise.all([
          getProductsAdmin(),
          getUsers(),
          getBusinesses(),
          getPqrsAdmin(),
        ]);
        setProducts(productsData.map(p => ({ ...p, isActive: p.isActive !== false })));
        setUsers(usersData);
        setBusinesses(businessData.map(b => ({ ...b, isActive: b.isActive !== false })));
        setPqrsItems(Array.isArray(pqrsData) ? pqrsData : []);
      } catch (error) {
        console.error("Error cargando datos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
  };

  // ---- PRODUCT ACTIONS ----
  const applyProductStatusChange = async (productId, currentStatus) => {
    const nextState = !currentStatus;
    try {
      await updateAdminProductStatus(productId, nextState);
      setProducts((prev) => prev.map((p) => (
        p.id === productId
          ? { ...p, isActive: nextState, hiddenByAdmin: !nextState, visibilitySource: !nextState ? 'admin' : null }
          : p
      )));
      addToast(nextState ? 'Producto activado.' : 'Producto desactivado.', 'success');
    } catch (error) {
      addToast(error?.message || 'No se pudo actualizar el estado del producto.', 'error');
    }
  };

  const requestToggleProductStatus = (product) => {
    setConfirmStatusChange({ type: 'product', item: product });
  };
  const requestToggleUserStatus = (user) => {
    setConfirmStatusChange({ type: 'user', item: user });
  };
  // ---- USER ACTIONS ----
  const handleSaveUser = async (formData) => {
    const payload = {
      name: (formData.name || '').trim(),
      email: (formData.email || '').trim(),
      role: formData.role || 'Comerciante',
      phone: (formData.phone || '').trim() || undefined,
    };
    try {
      if (import.meta.env.DEV) {
        console.info('[AdminDashboard] guardando usuario', {
          mode: editingUser ? 'edit' : 'create',
          payload,
        });
      }

      if (editingUser) {
        await updateUser(editingUser.id, payload);
        addToast('Usuario actualizado con éxito', 'success');
        setUsers(prev => prev.map(u => u.id === editingUser.id ? {
          ...u,
          ...payload,
        } : u));
      } else {
        const result = await createUser(payload);
        addToast(result.message || 'Usuario creado exitosamente', 'success');
        
        const newUserData = result.user || result.data || result;
        const newUser = normalizeUser(newUserData) || {
          ...payload,
          id: result.id || Date.now(),
        };
        setUsers(prev => [...prev, newUser]);
      }
      setShowUserModal(false);
      setEditingUser(null);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('[AdminDashboard] fallo guardando usuario', error);
      }
      throw error;
    }
  };
  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowUserModal(true);
  };

  const applyUserStatusChange = async (userId, currentStatus) => {
    const nextState = !currentStatus;
    try {
      await toggleUserStatus(userId, nextState);
      setUsers((prev) => prev.map((user) => (
        user.id === userId
          ? { ...user, state: nextState ? 1 : 0, isActive: nextState }
          : user
      )));
      addToast(nextState ? 'Usuario activado.' : 'Usuario desactivado.', 'success');
    } catch (error) {
      addToast(error?.message || 'No se pudo actualizar el estado del usuario.', 'error');
    }
  };

  const applyBusinessStatusChange = async (businessId, currentStatus) => {
    const nextState = !currentStatus;
    try {
      await updateBusinessStatus(businessId, nextState);
      setBusinesses((prev) => prev.map((b) => (b.id === businessId ? { ...b, isActive: nextState } : b)));
      addToast(nextState ? 'Negocio activado.' : 'Negocio suspendido.', 'success');
    } catch (error) {
      addToast(error?.message || 'No se pudo actualizar el estado del negocio.', 'error');
    }
  };

  const requestToggleBusinessStatus = (business) => {
    setConfirmStatusChange({ type: 'business', item: business });
  };

  const handleConfirmStatusChange = async () => {
    if (!confirmStatusChange) return;
    if (confirmStatusChange.type === 'product') {
      await applyProductStatusChange(confirmStatusChange.item.id, confirmStatusChange.item.isActive);
    }
    if (confirmStatusChange.type === 'business') {
      await applyBusinessStatusChange(confirmStatusChange.item.id, confirmStatusChange.item.isActive);
    }
    if (confirmStatusChange.type === 'user') {
      await applyUserStatusChange(confirmStatusChange.item.id, confirmStatusChange.item.isActive);
    }
    setConfirmStatusChange(null);
  };

  // ---- FILTERS ----
  const filteredProducts = products.filter(p => {
  const query = productSearch.toLowerCase();
  if (!query) return true;
  const matchTitle = p.title?.toLowerCase().includes(query);
  const matchCategory = p.category?.toLowerCase().includes(query);
  // Buscar por nombre de negocio/emprendedor
  const business = businesses.find(b => b.id === p.businessId || b.id === p.business_id);
  const matchBusiness = business?.name?.toLowerCase().includes(query);
  const seller = users.find(u => u.id === p.sellerId);
  const matchSeller = seller?.name?.toLowerCase().includes(query);
  return matchTitle || matchCategory || matchBusiness || matchSeller;
});

// Paginación
const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
const paginatedProducts = filteredProducts.slice(
  (currentPage - 1) * ITEMS_PER_PAGE,
  currentPage * ITEMS_PER_PAGE
);
  const filteredUsers = users.filter(u => {
  const query = userSearch.toLowerCase();
  const matchSearch = !query || 
    u.name?.toLowerCase().includes(query) || 
    u.role?.toLowerCase().includes(query) ||
    u.email?.toLowerCase().includes(query);
  
  const matchState = userStateFilter === 'all' || 
    (userStateFilter === 'active' && u.state === 1) || 
    (userStateFilter === 'inactive' && u.state === 0);
  
  return matchSearch && matchState;
});

const totalUserPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
const paginatedUsers = filteredUsers.slice(
  (userPage - 1) * ITEMS_PER_PAGE,
  userPage * ITEMS_PER_PAGE
);
  const filteredBusinesses = businesses.filter(b => {
  const query = businessSearch.toLowerCase();
  if (!query) return true;
  const matchName = b.name?.toLowerCase().includes(query);
  const matchPhone = b.phone?.toLowerCase().includes(query);
  return matchName || matchPhone;
});

const totalBusinessPages = Math.ceil(filteredBusinesses.length / ITEMS_PER_PAGE);
const paginatedBusinesses = filteredBusinesses.slice(
  (businessPage - 1) * ITEMS_PER_PAGE,
  businessPage * ITEMS_PER_PAGE
);
const filteredPqrs = pqrsItems.filter((item) => {
  const query = pqrsSearch.toLowerCase();
  if (!query) return true;
  return (
    (item.type || '').toLowerCase().includes(query) ||
    (item.description || '').toLowerCase().includes(query) ||
    (item.email || '').toLowerCase().includes(query) ||
    (item.status || '').toLowerCase().includes(query)
  );
});

const totalPqrsPages = Math.ceil(filteredPqrs.length / ITEMS_PER_PAGE);
const paginatedPqrs = filteredPqrs.slice(
  (pqrsPage - 1) * ITEMS_PER_PAGE,
  pqrsPage * ITEMS_PER_PAGE
);
  if (loading) {
    return (
      <div className="admin-dashboard container" aria-live="polite" aria-busy="true">
        <header className="admin-header">
          <div>
            <Skeleton width="260px" height="2rem" style={{ marginBottom: '0.5rem' }} />
            <Skeleton width="240px" height="1rem" />
          </div>
          <Skeleton width="140px" height="2.2rem" borderRadius="var(--radius-full)" />
        </header>

        <div className="admin-tabs">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} width="150px" height="2.8rem" borderRadius="var(--radius-md)" />
          ))}
        </div>

        <div className="admin-content card">
          <div className="pane-header">
            <Skeleton width="280px" height="1.7rem" style={{ marginBottom: '0.5rem' }} />
            <Skeleton width="400px" height="1rem" />
          </div>
          <div style={{ marginTop: '1rem', marginBottom: '1rem' }}>
            <Skeleton width="100%" height="2.8rem" borderRadius="var(--radius-full)" />
          </div>
          {[1, 2, 3, 4, 5].map((row) => (
            <Skeleton key={row} width="100%" height="3rem" borderRadius="var(--radius-sm)" style={{ marginBottom: '0.75rem' }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard container">
      <header className="admin-header">
        <div>
          <h1 className="admin-title">Panel de Administración</h1>
          <p className="admin-subtitle">Gestión global de la plataforma</p>
        </div>

       <Link to="/administrador/metricas" className="admin-metrics-link">
  <BarChart3 size={18} /> Ver Métricas
</Link>
      </header>

      {/* Tabs */}
      <div className="admin-tabs">
        <button className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}>
          <Package size={18} /> Artículos
        </button>
        <button className={`tab-btn ${activeTab === 'businesses' ? 'active' : ''}`}
          onClick={() => setActiveTab('businesses')}>
          <Briefcase size={18} /> Negocios
        </button>
        <button className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}>
          <Users size={18} /> Usuarios
        </button>
        <button className={`tab-btn ${activeTab === 'pqrs' ? 'active' : ''}`}
          onClick={() => setActiveTab('pqrs')}>
          <MessageSquare size={18} /> PQRs
        </button>
      </div>

      {/* Tab Content */}
      <div className="admin-content card">

        {/* ======= PRODUCTS TAB ======= */}
        {activeTab === 'products' && (
  <div className="tab-pane fade-in">
    <div className="pane-header">
      <h2>Artículos y Publicaciones</h2>
      <p>Maneja la visibilidad y estado de los productos en toda la página.</p>
    </div>

    {/* Barra de búsqueda dedicada + info */}
    <div className="admin-products-toolbar">
      <div className="admin-products-search">
        <SearchBar
          value={productSearch}
          onChange={(e) => { setProductSearch(e.target.value); setCurrentPage(1); }}
          onSubmit={(e) => e.preventDefault()}
          placeholder="Buscar por producto o emprendimiento..."
          isLocalSearch={true}
        />
      </div>
      <span className="admin-products-info">
        {filteredProducts.length} artículo{filteredProducts.length !== 1 ? 's' : ''} encontrado{filteredProducts.length !== 1 ? 's' : ''}
        {productSearch && ` para "${productSearch}"`}
      </span>
    </div>

    <div className="table-responsive">
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginatedProducts.map(product => (
            <tr key={product.id}>
              <td>#{product.id}</td>
              <td className="font-medium">{product.title}</td>
              <td className="capitalize">{product.category}</td>
              <td>${typeof product.price === 'number' ? product.price.toFixed(2) : product.price}</td>
              <td>
                <span 
                  className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}
                  data-tooltip={getProductStatusTooltip(product)}
                  style={{ cursor: 'help', position: 'relative' }}
                >
                  {product.isActive ? 'Activo' : (product.disabledByAdmin ? 'Oculto por admin' : 'Pausado')}
                </span>
              </td>
              <td>
                <Button
                  variant={product.isActive ? "secondary" : "primary"}
                  size="sm"
                  onClick={() => requestToggleProductStatus(product)}
                >
                  {product.isActive ? <><Power size={14} /> Desactivar</> : <><Activity size={14} /> Activar</>}
                </Button>
              </td>
            </tr>
          ))}
          {paginatedProducts.length === 0 && (
            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
              {productSearch ? `No se encontraron artículos para "${productSearch}"` : 'No hay artículos registrados.'}
            </td></tr>
          )}
        </tbody>
      </table>
    </div>

    {/* Paginación */}
    {totalPages > 1 && (
      <div className="admin-pagination">
        <button
          className="admin-page-btn nav-btn"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(p => p - 1)}
        >
          ← Anterior
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter(page => {
            if (totalPages <= 7) return true;
            if (page === 1 || page === totalPages) return true;
            if (Math.abs(page - currentPage) <= 1) return true;
            return false;
          })
          .reduce((acc, page, idx, arr) => {
            if (idx > 0 && page - arr[idx - 1] > 1) {
              acc.push('...');
            }
            acc.push(page);
            return acc;
          }, [])
          .map((item, idx) =>
            item === '...' ? (
              <span key={`dots-${idx}`} className="admin-pagination-info">...</span>
            ) : (
              <button
                key={item}
                className={`admin-page-btn ${currentPage === item ? 'active' : ''}`}
                onClick={() => setCurrentPage(item)}
              >
                {item}
              </button>
            )
          )}

        <button
          className="admin-page-btn nav-btn"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(p => p + 1)}
        >
          Siguiente →
        </button>

        <span className="admin-pagination-info">
          Página {currentPage} de {totalPages}
        </span>
      </div>
    )}
  </div>
)}

        {/* ======= BUSINESSES TAB ======= */}
        {activeTab === 'businesses' && (
  <div className="tab-pane fade-in">
    <div className="pane-header">
      <h2>Manejo de Negocios (Emprendedores)</h2>
      <p>Administra las cuentas de los negocios registrados.</p>
    </div>

    {/* Barra de búsqueda + info */}
    <div className="admin-products-toolbar">
      <div className="admin-products-search">
        <SearchBar
          value={businessSearch}
          onChange={(e) => { setBusinessSearch(e.target.value); setBusinessPage(1); }}
          onSubmit={(e) => e.preventDefault()}
          placeholder="Buscar por nombre de negocio..."
          isLocalSearch={true}
        />
      </div>
      <span className="admin-products-info">
        {filteredBusinesses.length} negocio{filteredBusinesses.length !== 1 ? 's' : ''} encontrado{filteredBusinesses.length !== 1 ? 's' : ''}
        {businessSearch && ` para "${businessSearch}"`}
      </span>
    </div>

    <div className="table-responsive">
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre del Negocio</th>
            <th>WhatsApp</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginatedBusinesses.map(business => (
            <tr key={business.id}>
              <td>#{business.id}</td>
              <td className="font-medium">{business.name}</td>
              <td>{business.whatsapp || business.phone || 'N/A'}</td>
              <td>
                <span className={`status-badge ${business.isActive ? 'active' : 'inactive'}`}>
                  {business.isActive ? 'Activo' : 'Suspendido'}
                </span>
              </td>
              <td>
                <Button
                  variant={business.isActive ? "secondary" : "primary"}
                  size="sm"
                  onClick={() => requestToggleBusinessStatus(business)}
                >
                  {business.isActive ? <><Power size={14} /> Suspender</> : <><Activity size={14} /> Activar</>}
                </Button>
              </td>
            </tr>
          ))}
          {paginatedBusinesses.length === 0 && (
            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
              {businessSearch ? `No se encontraron negocios para "${businessSearch}"` : 'No hay negocios registrados.'}
            </td></tr>
          )}
        </tbody>
      </table>
    </div>

    {/* Paginación */}
    {totalBusinessPages > 1 && (
      <div className="admin-pagination">
        <button
          className="admin-page-btn nav-btn"
          disabled={businessPage === 1}
          onClick={() => setBusinessPage(p => p - 1)}
        >
          ← Anterior
        </button>

        {Array.from({ length: totalBusinessPages }, (_, i) => i + 1)
          .filter(page => {
            if (totalBusinessPages <= 7) return true;
            if (page === 1 || page === totalBusinessPages) return true;
            if (Math.abs(page - businessPage) <= 1) return true;
            return false;
          })
          .reduce((acc, page, idx, arr) => {
            if (idx > 0 && page - arr[idx - 1] > 1) acc.push('...');
            acc.push(page);
            return acc;
          }, [])
          .map((item, idx) =>
            item === '...' ? (
              <span key={`dots-${idx}`} className="admin-pagination-info">...</span>
            ) : (
              <button
                key={item}
                className={`admin-page-btn ${businessPage === item ? 'active' : ''}`}
                onClick={() => setBusinessPage(item)}
              >
                {item}
              </button>
            )
          )}

        <button
          className="admin-page-btn nav-btn"
          disabled={businessPage === totalBusinessPages}
          onClick={() => setBusinessPage(p => p + 1)}
        >
          Siguiente →
        </button>

        <span className="admin-pagination-info">
          Página {businessPage} de {totalBusinessPages}
        </span>
      </div>
    )}
  </div>
)}

        {/* ======= USERS TAB ======= */}
        {activeTab === 'users' && (
  <div className="tab-pane fade-in">
    <div className="pane-header">
      <h2>Manejo de Usuarios</h2>
      <p>Administra los usuarios estándar y administradores. El registro de emprendedores es manual.</p>
      <Button variant="accent" size="sm" style={{ marginTop: '1rem' }}
        onClick={() => { setEditingUser(null); setShowUserModal(true); }}>
        <UserPlus size={16} /> Crear Usuario
      </Button>
    </div>

    {/* Barra de búsqueda + info */}
    <div className="admin-products-toolbar">
      <div className="admin-products-search">
        <SearchBar
          value={userSearch}
          onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
          onSubmit={(e) => e.preventDefault()}
          placeholder="Buscar por nombre, email o rol..."
          isLocalSearch={true}
        />
      </div>
      <span className="admin-products-info">
        {filteredUsers.length} usuario{filteredUsers.length !== 1 ? 's' : ''} encontrado{filteredUsers.length !== 1 ? 's' : ''}
        {userSearch && ` para "${userSearch}"`}
      </span>
    </div>

    {/* Filtro por estado */}
    <div className="admin-state-filter" style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
      <Button 
        variant={userStateFilter === 'all' ? 'accent' : 'secondary'}
        size="sm"
        onClick={() => { setUserStateFilter('all'); setUserPage(1); }}
      >
        Todos ({users.length})
      </Button>
      <Button 
        variant={userStateFilter === 'active' ? 'accent' : 'secondary'}
        size="sm"
        onClick={() => { setUserStateFilter('active'); setUserPage(1); }}
      >
        Activos ({users.filter(u => u.state === 1).length})
      </Button>
      <Button 
        variant={userStateFilter === 'inactive' ? 'accent' : 'secondary'}
        size="sm"
        onClick={() => { setUserStateFilter('inactive'); setUserPage(1); }}
      >
        Suspendidos ({users.filter(u => u.state === 0).length})
      </Button>
    </div>

    <div className="table-responsive">
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Rol</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginatedUsers.map(user => (
            <tr key={user.id}>
              <td>#{user.id}</td>
              <td className="font-medium">{user.name}</td>
              <td>
                <span className={`role-badge ${(user.role || 'comerciante').toLowerCase()}`}>
                  {user.role}
                </span>
              </td>
              <td>
                <span 
                  className={`status-badge ${user.state === 1 ? 'active' : 'inactive'}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {user.state === 1 ? 'Activo' : 'Suspendido'}
                </span>
              </td>
              <td>
                <div className="admin-action-group">
                  <Button variant="secondary" size="sm" onClick={() => handleEditUser(user)}>
                    <Pencil size={14} /> Editar
                  </Button>
                  <Button
                    variant={user.isActive ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => requestToggleUserStatus(user)}
                    title={user.isActive ? 'Desactivar usuario' : 'Activar usuario'}
                  >
                    {user.isActive ? <><Power size={14} /> Desactivar</> : <><Activity size={14} /> Activar</>}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {paginatedUsers.length === 0 && (
            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>
              {userSearch ? `No se encontraron usuarios para "${userSearch}"` : 'No hay usuarios registrados.'}
            </td></tr>
          )}
        </tbody>
      </table>
    </div>

    {/* Paginación */}
    {totalUserPages > 1 && (
      <div className="admin-pagination">
        <button
          className="admin-page-btn nav-btn"
          disabled={userPage === 1}
          onClick={() => setUserPage(p => p - 1)}
        >
          ← Anterior
        </button>

        {Array.from({ length: totalUserPages }, (_, i) => i + 1)
          .filter(page => {
            if (totalUserPages <= 7) return true;
            if (page === 1 || page === totalUserPages) return true;
            if (Math.abs(page - userPage) <= 1) return true;
            return false;
          })
          .reduce((acc, page, idx, arr) => {
            if (idx > 0 && page - arr[idx - 1] > 1) acc.push('...');
            acc.push(page);
            return acc;
          }, [])
          .map((item, idx) =>
            item === '...' ? (
              <span key={`dots-${idx}`} className="admin-pagination-info">...</span>
            ) : (
              <button
                key={item}
                className={`admin-page-btn ${userPage === item ? 'active' : ''}`}
                onClick={() => setUserPage(item)}
              >
                {item}
              </button>
            )
          )}

        <button
          className="admin-page-btn nav-btn"
          disabled={userPage === totalUserPages}
          onClick={() => setUserPage(p => p + 1)}
        >
          Siguiente →
        </button>

        <span className="admin-pagination-info">
          Página {userPage} de {totalUserPages}
        </span>
      </div>
    )}
  </div>
)}

        {/* ======= PQRS TAB ======= */}
        {activeTab === 'pqrs' && (
  <div className="tab-pane fade-in">
    <div className="pane-header">
      <h2>PQRS</h2>
      <p>Visualiza las peticiones, quejas, reclamos y sugerencias enviadas por usuarios.</p>
    </div>

    <div className="admin-products-toolbar">
      <div className="admin-products-search">
        <SearchBar
          value={pqrsSearch}
          onChange={(e) => { setPqrsSearch(e.target.value); setPqrsPage(1); }}
          onSubmit={(e) => e.preventDefault()}
          placeholder="Buscar por tipo, correo o estado..."
          isLocalSearch={true}
        />
      </div>
      <span className="admin-products-info">
        {filteredPqrs.length} PQR{filteredPqrs.length !== 1 ? 's' : ''} encontrada{filteredPqrs.length !== 1 ? 's' : ''}
        {pqrsSearch && ` para "${pqrsSearch}"`}
      </span>
    </div>

    <div className="table-responsive">
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Tipo</th>
            <th>Correo</th>
            <th>Estado</th>
            <th>Fecha</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginatedPqrs.map((item) => {
            const formatDate = (dateString) => {
              if (!dateString) return 'Sin fecha';
              try {
                return new Date(dateString).toLocaleDateString('es-CO', {
                  year: '2-digit',
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                });
              } catch {
                return dateString;
              }
            };
            return (
              <tr key={item.id}>
                <td>#{item.id}</td>
                <td><strong>{item.type || 'No definido'}</strong></td>
                <td style={{ fontSize: '0.9rem' }}>{item.email || 'Sin correo'}</td>
                <td>
                  <span className={`status-badge ${(item.status || '').toLowerCase().includes('recibida') ? 'inactive' : 'active'}`}>
                    {item.status || 'Pendiente'}
                  </span>
                </td>
                <td style={{ fontSize: '0.9rem' }}>{formatDate(item.date)}</td>
                <td>
                  <Button variant="secondary" size="sm" onClick={() => setSelectedPqrs(item)}>
                    <Eye size={14} /> Ver
                  </Button>
                </td>
              </tr>
            );
          })}
          {paginatedPqrs.length === 0 && (
            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
              {pqrsSearch ? `No se encontraron PQRs para "${pqrsSearch}"` : 'No hay PQRs registrados.'}
            </td></tr>
          )}
        </tbody>
      </table>
    </div>

    {totalPqrsPages > 1 && (
      <div className="admin-pagination">
        <button
          className="admin-page-btn nav-btn"
          disabled={pqrsPage === 1}
          onClick={() => setPqrsPage((p) => p - 1)}
        >
          ← Anterior
        </button>

        {Array.from({ length: totalPqrsPages }, (_, i) => i + 1)
          .filter((page) => {
            if (totalPqrsPages <= 7) return true;
            if (page === 1 || page === totalPqrsPages) return true;
            if (Math.abs(page - pqrsPage) <= 1) return true;
            return false;
          })
          .reduce((acc, page, idx, arr) => {
            if (idx > 0 && page - arr[idx - 1] > 1) acc.push('...');
            acc.push(page);
            return acc;
          }, [])
          .map((item, idx) =>
            item === '...' ? (
              <span key={`pqrs-dots-${idx}`} className="admin-pagination-info">...</span>
            ) : (
              <button
                key={item}
                className={`admin-page-btn ${pqrsPage === item ? 'active' : ''}`}
                onClick={() => setPqrsPage(item)}
              >
                {item}
              </button>
            )
          )}

        <button
          className="admin-page-btn nav-btn"
          disabled={pqrsPage === totalPqrsPages}
          onClick={() => setPqrsPage((p) => p + 1)}
        >
          Siguiente →
        </button>

        <span className="admin-pagination-info">
          Página {pqrsPage} de {totalPqrsPages}
        </span>
      </div>
    )}
  </div>
)}
      </div>

      {/* ======= MODALS ======= */}
      {showUserModal && (
        <UserFormModal
          user={editingUser}
          onSave={handleSaveUser}
          onClose={() => { setShowUserModal(false); setEditingUser(null); }}
        />
      )}
      {confirmStatusChange && (
        <Modal
          title={
            confirmStatusChange.type === 'business'
              ? (confirmStatusChange.item.isActive ? 'Suspender negocio' : 'Activar negocio')
              : confirmStatusChange.type === 'product'
                ? (confirmStatusChange.item.isActive ? 'Desactivar producto' : 'Activar producto')
                : (confirmStatusChange.item.isActive ? 'Desactivar usuario' : 'Activar usuario')
          }
          onClose={() => setConfirmStatusChange(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setConfirmStatusChange(null)}>Cancelar</Button>
              <Button variant="accent" onClick={handleConfirmStatusChange}>
                {confirmStatusChange.item.isActive ? 'Sí, desactivar' : 'Sí, activar'}
              </Button>
            </>
          }
        >
          <p className="admin-confirm-text">
            {confirmStatusChange.item.isActive ? (
              <>
                ¿Estás seguro de {confirmStatusChange.type === 'business' ? 'suspender' : 'desactivar'}{' '}
                <strong>{confirmStatusChange.item.name || confirmStatusChange.item.title}</strong>?
              </>
            ) : (
              <>
                ¿Estás seguro de activar <strong>{confirmStatusChange.item.name || confirmStatusChange.item.title}</strong>?
              </>
            )}
          </p>
        </Modal>
      )}
      {selectedPqrs && (
        <PqrsDetailModal pqrs={selectedPqrs} onClose={() => setSelectedPqrs(null)} />
      )}
    </div>
  );
};

export default AdminDashboard;
