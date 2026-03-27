import React, { useState, useEffect } from 'react';
import SearchBar from '../components/UI/SearchBar';
import Button from '../components/UI/Button';
import { getProducts, updateProductStatus, getUsers, getBusinesses, getCategories } from '../services/api';
import { Package, Users, Briefcase, Activity, Power, Grid } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [searchTerm, setSearchTerm] = useState('');
  
  // States from API
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Al cargar el Dashboard, pedimos los datos desde los servicios listos para MySQL
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsData, usersData, businessData, categoriesData] = await Promise.all([
          getProducts(),
          getUsers(),
          getBusinesses(),
          getCategories()
        ]);
        
        // Asignamos una bandera de 'isActive' a los productos para simular si no existen en mock
        const mappedProducts = productsData.map(p => ({ ...p, isActive: p.isActive !== false }));
        setProducts(mappedProducts);
        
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
    // Aquí puedes disparar la búsqueda a la API usando el searchTerm.
    console.log("Buscar en dashboard:", searchTerm);
  };

  const toggleProductStatus = async (productId, currentStatus) => {
    // Update local state first for quick UI response
    setProducts(products.map(p => p.id === productId ? { ...p, isActive: !currentStatus } : p));
    
    // Send to API
    await updateProductStatus(productId, !currentStatus);
  };

  // Filtration based on search term for active tab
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
        
        <div className="admin-search-wrapper">
          <SearchBar 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onSubmit={handleSearch}
            placeholder="Buscar productos, usuarios o negocios..."
          />
        </div>
      </header>

      {/* Tabs / Navegación interna */}
      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          <Package size={18} /> Artículos (Publicaciones)
        </button>
        <button 
          className={`tab-btn ${activeTab === 'businesses' ? 'active' : ''}`}
          onClick={() => setActiveTab('businesses')}
        >
          <Briefcase size={18} /> Negocios
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={18} /> Usuarios
        </button>
        <button 
          className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <Grid size={18} /> Categorías
        </button>
      </div>

      {/* Contenido principal según la pestaña */}
      <div className="admin-content card">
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
                          variant={product.isActive ? "outline" : "primary"}
                          onClick={() => toggleProductStatus(product.id, product.isActive)}
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        >
                          {product.isActive ? <Power size={14} style={{ marginRight: '6px' }} /> : <Activity size={14} style={{ marginRight: '6px' }} />}
                          {product.isActive ? 'Desactivar' : 'Activar'}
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

        {activeTab === 'businesses' && (
          <div className="tab-pane fade-in">
            <div className="pane-header">
              <h2>Manejo de Negocios (Emprendedores)</h2>
              <p>Administra las cuentas de los negocios registrados.</p>
              <Button style={{ marginTop: '1rem' }}>+ Agregar Negocio Manualmente</Button>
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
                         <span className={`status-badge active`}>Activo</span>
                      </td>
                      <td>
                        <Button variant="outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                          Suspender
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

        {activeTab === 'users' && (
          <div className="tab-pane fade-in">
             <div className="pane-header">
              <h2>Manejo de Usuarios</h2>
              <p>Administra los usuarios estándar y administradores.</p>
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
                        <Button variant="outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                          Editar
                        </Button>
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

        {activeTab === 'categories' && (
          <div className="tab-pane fade-in">
             <div className="pane-header">
              <h2>Manejo de Categorías</h2>
              <p>Administra las categorías de productos de la plataforma.</p>
              <Button style={{ marginTop: '1rem' }}>+ Agregar Categoría</Button>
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
                        <Button variant="outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                          Editar
                        </Button>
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
    </div>
  );
};

export default AdminDashboard;
