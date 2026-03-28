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
    phone: user?.phone || '',
    role: user?.role || 'Entrepreneur',
  });

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    onSave(form);
  };

  return (
    <Modal
      title={isEditing ? 'Editar Usuario' : 'Crear Usuario Emprendedor'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="accent" onClick={handleSubmit}>
            {isEditing ? 'Guardar Cambios' : 'Crear Usuario'}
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
        <label className="admin-form-label">Teléfono</label>
        <input className="admin-form-input" type="tel" placeholder="+57 300 123 4567"
          value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} />
      </div>
      <div className="admin-form-group">
        <label className="admin-form-label">Rol</label>
        <select className="admin-form-select" value={form.role}
          onChange={(e) => handleChange('role', e.target.value)}>
          <option value="Entrepreneur">Emprendedor</option>
          <option value="Admin">Administrador</option>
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
  const [searchTerm, setSearchTerm] = useState('');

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
    if (editingUser) {
      await updateUser(editingUser.id, formData);
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...formData } : u));
    } else {
      const newUser = await createUser({ ...formData, isActive: true });
      setUsers(prev => [...prev, newUser]);
    }
    setShowUserModal(false);
    setEditingUser(null);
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
  const filteredProducts = products.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredBusinesses = businesses.filter(b => b.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredCategories = categories.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Cargando Panel de Administración...</div>;

  return (
    <div className="admin-dashboard container">
      <header className="admin-header">
        <div>
          <h1 className="admin-title">Panel de Administración</h1>
          <p className="admin-subtitle">Gestión global de la plataforma</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/admin/metrics" className="admin-metrics-link">
            <BarChart3 size={18} /> Ver Métricas
          </Link>
          <div className="admin-search-wrapper">
            <SearchBar
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onSubmit={handleSearch}
              placeholder="Buscar productos, usuarios o negocios..."
            />
          </div>
        </div>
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
                  {filteredProducts.map(product => (
                    <tr key={product.id}>
                      <td>#{product.id}</td>
                      <td className="font-medium">{product.title}</td>
                      <td className="capitalize">{product.category}</td>
                      <td>${product.price.toFixed(2)}</td>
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
                  {filteredProducts.length === 0 && (
                    <tr><td colSpan="6" style={{ textAlign: 'center' }}>No se encontraron artículos.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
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
                  {filteredBusinesses.map(business => (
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
                  {filteredBusinesses.length === 0 && (
                    <tr><td colSpan="5" style={{ textAlign: 'center' }}>No se encontraron negocios.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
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
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Rol</th>
                    <th>Teléfono</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id}>
                      <td>#{user.id}</td>
                      <td className="font-medium">{user.name}</td>
                      <td>
                        <span className={`role-badge ${user.role.toLowerCase()}`}>{user.role}</span>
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
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan="5" style={{ textAlign: 'center' }}>No se encontraron usuarios.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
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
                  {filteredCategories.map(category => (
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
                  {filteredCategories.length === 0 && (
                    <tr><td colSpan="4" style={{ textAlign: 'center' }}>No se encontraron categorías.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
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
