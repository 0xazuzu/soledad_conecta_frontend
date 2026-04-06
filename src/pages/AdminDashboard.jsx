import { useAppContext } from '../context/AppContext';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SearchBar from '../components/UI/SearchBar';
import Button from '../components/UI/Button';
import {
  getProducts,
  updateProductStatus,
  getUsers,
  getBusinesses,
  getCategories,
  createUser,
  normalizeUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
  addBusiness,
  updateBusinessStatus,
  addCategory,
  updateCategory,
  deleteCategory,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/api';
import {
  Package,
  Users,
  Briefcase,
  Power,
  Activity,
  Grid,
  X,
  Plus,
  Pencil,
  Trash2,
  BarChart3,
  UserPlus,
  FolderPlus,
} from 'lucide-react';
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

const ConfirmModal = ({ message, itemName, onConfirm, onCancel }) => (
  <Modal
    title="Confirmar acción"
    onClose={onCancel}
    footer={
      <>
        <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button variant="primary" onClick={onConfirm} style={{ backgroundColor: '#dc2626' }}>Eliminar</Button>
      </>
    }
  >
    <p className="admin-confirm-text">
      ¿Estás seguro de que deseas eliminar <strong>{itemName}</strong>? Esta acción no se puede deshacer.
    </p>
  </Modal>
);


// --- User Form Modal ---
const UserFormModal = ({ user, onSave, onClose }) => {
  const isEditing = !!user;
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: user?.password || '',
    role: user?.role || 'comerciante',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

   const handleSubmit = async () => {
    if (!form.name.trim() || !form.email.trim() || (!isEditing && !form.password.trim())) {
        addToast('Por favor completa todos los campos obligatorios.', 'info');
      return;
    }
    
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } catch (error) {
      addToast('Ocurrió un error. Intenta nuevamente.', 'error');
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
            {loading ? 'Procesando...' : (isEditing ? 'Guardar Cambios' : 'Crear Usuario')}
          </Button>
        </>
      }
    >
      <div className="admin-form-group">
        <label className="admin-form-label">Nombre completo *</label>
        <input className="admin-form-input" type="text" placeholder="Ej: María García"
          value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
      </div>
      <div className="admin-form-group">
        <label className="admin-form-label">Correo Electronico</label>
        <input className="admin-form-input" type="email" placeholder="ejemplo@correo.com"
          value={form.email} onChange={(e) => handleChange('email', e.target.value)} />
      </div>

       {!isEditing && (
        <div className="admin-form-group">
          <label className="admin-form-label">Contraseña *</label>
          <input className="admin-form-input" type="password" placeholder="Mínimo 8 caracteres"
            value={form.password} onChange={(e) => handleChange('password', e.target.value)} />
        </div>
      )}

      <div className="admin-form-group">
        <label className="admin-form-label">Rol</label>
        <select className="admin-form-select" value={form.role}
          onChange={(e) => handleChange('role', e.target.value)}>
          <option value="comerciante">Comerciante</option>
          <option value="administrador">Administrador</option>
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

// --- Category Form Modal ---
const CategoryFormModal = ({ category, onSave, onClose }) => {
  const isEditing = !!category;
  const [form, setForm] = useState({
    id: category?.id || '',
    name: category?.name || '',
    icon: category?.icon || 'ShoppingBag',
  });

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    const id = form.id || form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    onSave({ ...form, id });
  };

  const iconOptions = [
    { value: 'Shirt', label: 'Camisa (Moda)' },
    { value: 'Sparkles', label: 'Estrella (Belleza)' },
    { value: 'Utensils', label: 'Cubiertos (Alimentos)' },
    { value: 'Briefcase', label: 'Maletín (Servicios)' },
    { value: 'Home', label: 'Casa (Hogar)' },
    { value: 'Coffee', label: 'Café (Restaurantes)' },
    { value: 'ShoppingBag', label: 'Bolsa (General)' },
    { value: 'Heart', label: 'Corazón' },
    { value: 'Star', label: 'Estrella' },
    { value: 'Zap', label: 'Rayo' },
  ];

  return (
    <Modal
      title={isEditing ? 'Editar Categoría' : 'Crear Categoría'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="accent" onClick={handleSubmit}>
            {isEditing ? 'Guardar Cambios' : 'Crear Categoría'}
          </Button>
        </>
      }
    >
      <div className="admin-form-group">
        <label className="admin-form-label">Nombre de la categoría *</label>
        <input className="admin-form-input" type="text" placeholder="Ej: Tecnología"
          value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
      </div>
      {isEditing && (
        <div className="admin-form-group">
          <label className="admin-form-label">ID de categoría</label>
          <input className="admin-form-input" type="text" value={form.id} disabled
            style={{ opacity: 0.6, cursor: 'not-allowed' }} />
          <p className="admin-form-hint">El ID no se puede cambiar una vez creado.</p>
        </div>
      )}
      <div className="admin-form-group">
        <label className="admin-form-label">Icono</label>
        <select className="admin-form-select" value={form.icon}
          onChange={(e) => handleChange('icon', e.target.value)}>
          {iconOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    </Modal>
  );
};

// --- Business Form Modal (Admin creates businesses) ---
const BusinessFormModal = ({ business, onSave, onClose }) => {
  const isEditing = !!business;
  const [form, setForm] = useState({
    name: business?.name || '',
    phone: business?.phone || '',
  });

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    onSave(form);
  };

  return (
    <Modal
      title={isEditing ? 'Editar Negocio' : 'Agregar Negocio'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="accent" onClick={handleSubmit}>
            {isEditing ? 'Guardar Cambios' : 'Crear Negocio'}
          </Button>
        </>
      }
    >
      <div className="admin-form-group">
        <label className="admin-form-label">Nombre del negocio *</label>
        <input className="admin-form-input" type="text" placeholder="Ej: Tienda de María"
          value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
      </div>
      <div className="admin-form-group">
        <label className="admin-form-label">Teléfono de contacto</label>
        <input className="admin-form-input" type="tel" placeholder="+57 300 123 4567"
          value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} />
      </div>
      <p className="admin-form-hint">
        El emprendedor podrá completar el resto de su información desde su propio panel.
      </p>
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
const [categorySearch, setCategorySearch] = useState('');
const [categoryPage, setCategoryPage] = useState(1);
const ITEMS_PER_PAGE = 10;
  // Data states
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [showBusinessModal, setShowBusinessModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null); // { type, item }

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsData, usersData, businessData, categoriesData] = await Promise.all([
          getProducts(),
          getUsers(),
          getBusinesses(),
          getCategories()
        ]);
        setProducts(productsData.map(p => ({ ...p, isActive: p.isActive !== false })));
        setUsers(usersData);
        setBusinesses(businessData.map(b => ({ ...b, isActive: b.isActive !== false })));
        setCategories(categoriesData);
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
  const toggleProductStatus = async (productId, currentStatus) => {
    setProducts(products.map(p => p.id === productId ? { ...p, isActive: !currentStatus } : p));
    await updateProductStatus(productId, !currentStatus);
  };
  // ---- USER ACTIONS ----
  const handleSaveUser = async (formData) => {
    try {
      if (editingUser) {
        await updateUser(editingUser.id, formData);
        addToast('Usuario actualizado con éxito', 'success');
        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...formData } : u));
      } else {
        const result = await createUser(formData);
        addToast(result.message || 'Usuario creado exitosamente', 'success');
        
        const newUserData = result.user || result.data || result;
        const newUser = normalizeUser(newUserData) || { ...formData, id: result.id || Date.now() };
        setUsers(prev => [...prev, newUser]);
      }
      setShowUserModal(false);
      setEditingUser(null);
    } catch (error) {
      addToast(error.message, 'error');
      throw error;
    }
  };
  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowUserModal(true);
  };

  const handleDeleteUser = async () => {
    if (!confirmDelete || confirmDelete.type !== 'user') return;
    await deleteUser(confirmDelete.item.id);
    setUsers(prev => prev.filter(u => u.id !== confirmDelete.item.id));
    setConfirmDelete(null);
  };

  // ---- BUSINESS ACTIONS ----
  const handleSaveBusiness = async (formData) => {
    const newBusiness = await addBusiness(formData);
    setBusinesses(prev => [...prev, { ...formData, id: newBusiness.id, isActive: true }]);
    setShowBusinessModal(false);
  };

  const handleToggleBusinessStatus = async (businessId, currentStatus) => {
    setBusinesses(prev => prev.map(b => b.id === businessId ? { ...b, isActive: !currentStatus } : b));
    await updateBusinessStatus(businessId, !currentStatus);
  };

  // ---- CATEGORY ACTIONS ----
  const handleSaveCategory = async (formData) => {
    if (editingCategory) {
      await updateCategory(editingCategory.id, formData);
      setCategories(prev => prev.map(c => c.id === editingCategory.id ? { ...c, ...formData } : c));
    } else {
      const newCat = await addCategory(formData);
      setCategories(prev => [...prev, newCat]);
    }
    setShowCategoryModal(false);
    setEditingCategory(null);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setShowCategoryModal(true);
  };

  const handleDeleteCategory = async () => {
    if (!confirmDelete || confirmDelete.type !== 'category') return;
    await deleteCategory(confirmDelete.item.id);
    setCategories(prev => prev.filter(c => c.id !== confirmDelete.item.id));
    setConfirmDelete(null);
  };

  // ---- GENERIC DELETE HANDLER ----
  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    if (confirmDelete.type === 'user') await handleDeleteUser();
    else if (confirmDelete.type === 'category') await handleDeleteCategory();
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
  if (!query) return true;
  const matchName = u.name?.toLowerCase().includes(query);
  const matchRole = u.role?.toLowerCase().includes(query);
  const matchPhone = u.phone?.toLowerCase().includes(query);
  const matchEmail = u.email?.toLowerCase().includes(query);
  return matchName || matchRole || matchPhone || matchEmail;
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
  const filteredCategories = categories.filter(c => {
  const query = categorySearch.toLowerCase();
  if (!query) return true;
  const matchName = c.name?.toLowerCase().includes(query);
  const matchId = c.id?.toString().toLowerCase().includes(query);
  return matchName || matchId;
});

const totalCategoryPages = Math.ceil(filteredCategories.length / ITEMS_PER_PAGE);
const paginatedCategories = filteredCategories.slice(
  (categoryPage - 1) * ITEMS_PER_PAGE,
  categoryPage * ITEMS_PER_PAGE
);

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Cargando Panel de Administración...</div>;

  return (
    <div className="admin-dashboard container">
      <header className="admin-header">
        <div>
          <h1 className="admin-title">Panel de Administración</h1>
          <p className="admin-subtitle">Gestión global de la plataforma</p>
        </div>

       <Link to="/admin/metrics" className="admin-metrics-link">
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
        <button className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}>
          <Grid size={18} /> Categorías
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
                <span className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                  {product.isActive ? 'Activo' : 'Pausado'}
                </span>
              </td>
              <td>
                <Button
                  variant={product.isActive ? "secondary" : "primary"}
                  size="sm"
                  onClick={() => toggleProductStatus(product.id, product.isActive)}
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
      <Button variant="accent" size="sm" style={{ marginTop: '1rem' }}
        onClick={() => setShowBusinessModal(true)}>
        <Plus size={16} /> Agregar Negocio
      </Button>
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
            <th>Teléfono</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginatedBusinesses.map(business => (
            <tr key={business.id}>
              <td>#{business.id}</td>
              <td className="font-medium">{business.name}</td>
              <td>{business.phone || 'N/A'}</td>
              <td>
                <span className={`status-badge ${business.isActive ? 'active' : 'inactive'}`}>
                  {business.isActive ? 'Activo' : 'Suspendido'}
                </span>
              </td>
              <td>
                <Button
                  variant={business.isActive ? "secondary" : "primary"}
                  size="sm"
                  onClick={() => handleToggleBusinessStatus(business.id, business.isActive)}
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
          placeholder="Buscar por nombre, rol o correo..."
          isLocalSearch={true}
        />
      </div>
      <span className="admin-products-info">
        {filteredUsers.length} usuario{filteredUsers.length !== 1 ? 's' : ''} encontrado{filteredUsers.length !== 1 ? 's' : ''}
        {userSearch && ` para "${userSearch}"`}
      </span>
    </div>

    <div className="table-responsive">
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Rol</th>
            <th>Estado</th>
            <th>Teléfono</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginatedUsers.map(user => (
            <tr key={user.id}>
              <td>#{user.id}</td>
              <td className="font-medium">{user.name}</td>
              <td>
              <span className={`role-badge ${(user.role || 'comerciante').toLowerCase()}`}>{user.role}</span>
              </td>
              <td>
                <span className={`status-badge ${user.state === 1 ? 'active' : 'inactive'}`}>
                  {user.state === 1 ? 'Activo' : 'Inactivo'}
                </span>
              </td>
              <td>{user.phone || 'N/A'}</td>
              <td>
                <div className="admin-action-group">
                  <Button variant="secondary" size="sm" onClick={() => handleEditUser(user)}>
                    <Pencil size={14} /> Editar
                  </Button>
                  <Button variant="secondary" size="sm"
                    onClick={() => setConfirmDelete({ type: 'user', item: user })}
                    style={{ color: '#dc2626' }}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {paginatedUsers.length === 0 && (
            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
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

        {/* ======= CATEGORIES TAB ======= */}
        {activeTab === 'categories' && (
  <div className="tab-pane fade-in">
    <div className="pane-header">
      <h2>Manejo de Categorías</h2>
      <p>Administra las categorías de productos de la plataforma.</p>
      <Button variant="accent" size="sm" style={{ marginTop: '1rem' }}
        onClick={() => { setEditingCategory(null); setShowCategoryModal(true); }}>
        <FolderPlus size={16} /> Agregar Categoría
      </Button>
    </div>

    {/* Barra de búsqueda + info */}
    <div className="admin-products-toolbar">
      <div className="admin-products-search">
        <SearchBar
          value={categorySearch}
          onChange={(e) => { setCategorySearch(e.target.value); setCategoryPage(1); }}
          onSubmit={(e) => e.preventDefault()}
          placeholder="Buscar por nombre o ID de categoría..."
          isLocalSearch={true}
        />
      </div>
      <span className="admin-products-info">
        {filteredCategories.length} categoría{filteredCategories.length !== 1 ? 's' : ''} encontrada{filteredCategories.length !== 1 ? 's' : ''}
        {categorySearch && ` para "${categorySearch}"`}
      </span>
    </div>

    <div className="table-responsive">
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Icono</th>
            <th>Nombre de Categoría</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {paginatedCategories.map(category => (
            <tr key={category.id}>
              <td className="font-medium">{category.id}</td>
              <td>{category.icon}</td>
              <td className="capitalize">{category.name}</td>
              <td>
                <div className="admin-action-group">
                  <Button variant="secondary" size="sm" onClick={() => handleEditCategory(category)}>
                    <Pencil size={14} /> Editar
                  </Button>
                  <Button variant="secondary" size="sm"
                    onClick={() => setConfirmDelete({ type: 'category', item: category })}
                    style={{ color: '#dc2626' }}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {paginatedCategories.length === 0 && (
            <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>
              {categorySearch ? `No se encontraron categorías para "${categorySearch}"` : 'No hay categorías registradas.'}
            </td></tr>
          )}
        </tbody>
      </table>
    </div>

    {/* Paginación */}
    {totalCategoryPages > 1 && (
      <div className="admin-pagination">
        <button
          className="admin-page-btn nav-btn"
          disabled={categoryPage === 1}
          onClick={() => setCategoryPage(p => p - 1)}
        >
          ← Anterior
        </button>

        {Array.from({ length: totalCategoryPages }, (_, i) => i + 1)
          .filter(page => {
            if (totalCategoryPages <= 7) return true;
            if (page === 1 || page === totalCategoryPages) return true;
            if (Math.abs(page - categoryPage) <= 1) return true;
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
                className={`admin-page-btn ${categoryPage === item ? 'active' : ''}`}
                onClick={() => setCategoryPage(item)}
              >
                {item}
              </button>
            )
          )}

        <button
          className="admin-page-btn nav-btn"
          disabled={categoryPage === totalCategoryPages}
          onClick={() => setCategoryPage(p => p + 1)}
        >
          Siguiente →
        </button>

        <span className="admin-pagination-info">
          Página {categoryPage} de {totalCategoryPages}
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
      {showCategoryModal && (
        <CategoryFormModal
          category={editingCategory}
          onSave={handleSaveCategory}
          onClose={() => { setShowCategoryModal(false); setEditingCategory(null); }}
        />
      )}
      {showBusinessModal && (
        <BusinessFormModal
          onSave={handleSaveBusiness}
          onClose={() => setShowBusinessModal(false)}
        />
      )}
      {confirmDelete && (
        <ConfirmModal
          itemName={confirmDelete.item.name || confirmDelete.item.title}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
