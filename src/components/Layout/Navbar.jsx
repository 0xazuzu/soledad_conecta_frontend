import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Sun, Moon, User, Store, LayoutDashboard, ChevronDown, HelpCircle, ShoppingBag, Menu, X } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { getAuthToken } from '../../services/api';
import SearchBar from '../UI/SearchBar';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import './Navbar.css';

const showDevDemo = import.meta.env.DEV;

const Navbar = () => {
  const { theme, toggleTheme, currentUser, loginAs, users, logout, categories } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [showVenderModal, setShowVenderModal] = useState(false);
  const [venderStep, setVenderStep] = useState(1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    if (location.pathname === '/search') {
      setSearchTerm(searchParams.get('q') || '');
    } else {
      setSearchTerm('');
    }
  }, [location.pathname, searchParams]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const handleKeydown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!event.target.closest('.role-switcher-dropdown')) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const isAdminView = location.pathname.startsWith('/admin');
  const isEntrepreneurView = location.pathname.startsWith('/entrepreneur');
  const isDashboardView = isAdminView || isEntrepreneurView;
  const hideSearch = isDashboardView;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
      setMobileMenuOpen(false);
    }
  };

  const isGuest = !currentUser;
  const showGuestDropdown = isGuest && showDevDemo;
  const isAdminRole = (role) => ['admin', 'administrador', 'Admin'].includes(role);
  const isMerchantRole = (role) => ['comerciante', 'emprendedor', 'Entrepreneur', 'Comerciante'].includes(role);
  
  // Render Mobile Menu Portal
  const renderMobileMenu = () => {
    return createPortal(
      <>
        <div 
          className={`nav-mobile-overlay ${mobileMenuOpen ? 'open' : ''}`} 
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
        <nav 
          id="navbar-mobile-menu"
          className={`nav-mobile-menu ${mobileMenuOpen ? 'open' : ''}`} 
          aria-label="Menú móvil"
          role="dialog"
          aria-modal="true"
        >
          <div className="nav-mobile-header">
            <Link to="/" className="nav-logo" onClick={() => setMobileMenuOpen(false)}>
              <span className="nav-logo-text-soledad">SOLEDAD</span>
              <span className="nav-logo-text-conecta">CONECTA</span>
            </Link>
            <button className="nav-mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label="Cerrar menú">
              <X size={24} />
            </button>
          </div>

          {!hideSearch && (
            <div className="nav-mobile-search">
              <SearchBar 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                onSubmit={handleSearch} 
                placeholder="Buscar productos..."
              />
            </div>
          )}

          {isDashboardView ? (
            <div className="nav-mobile-links">
              <div className="nav-mobile-section-title">
                {isAdminView ? 'Panel de Administración' : 'Panel de Emprendedor'}
              </div>
              <Link 
                to="/" 
                className="nav-mobile-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShoppingBag size={20} /> Volver a la vitrina
              </Link>
              <div className="nav-mobile-divider" />

              {isGuest ? (
                <Link 
                  to="/login" 
                  className="nav-mobile-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User size={20} /> Iniciar sesión
                </Link>
              ) : (
                <>
                  <div className="nav-mobile-section-title">{currentUser.name}</div>
                  <button 
                    className="nav-mobile-link" 
                    onClick={() => { logout(); navigate('/'); setMobileMenuOpen(false); }}
                    style={{ color: '#ef4444' }}
                  >
                    Cerrar sesión
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="nav-mobile-links">
              <Link 
                to="/" 
                className={`nav-mobile-link ${location.pathname === '/' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Inicio
              </Link>
              <Link 
                to="/productos"
                className={`nav-mobile-link ${location.pathname === '/productos' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <ShoppingBag size={20} /> Productos
              </Link>
              <Link 
                to="/emprendimientos" 
                className={`nav-mobile-link ${location.pathname === '/emprendimientos' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Store size={20} /> Emprendimientos
              </Link>
              <button 
                className="nav-mobile-link"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setVenderStep(1);
                  setShowVenderModal(true);
                }}
              >
                <ShoppingBag size={20} /> Vender
              </button>
              <Link 
                to="/pqrs" 
                className={`nav-mobile-link ${location.pathname === '/pqrs' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <HelpCircle size={20} /> Ayudas / PQR
              </Link>

              <div className="nav-mobile-divider" />

              {isGuest ? (
                <Link 
                  to="/login" 
                  className="nav-mobile-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User size={20} /> Iniciar sesión
                </Link>
              ) : (
                <>
                  <div className="nav-mobile-section-title">{currentUser.name}</div>
                  {isAdminRole(currentUser.role) && (
                    <Link to="/admin" className="nav-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                      <LayoutDashboard size={20} /> Panel Admin
                    </Link>
                  )}
                  {isMerchantRole(currentUser.role) && (
                    <Link to="/entrepreneur" className="nav-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                      <Store size={20} /> Mi negocio
                    </Link>
                  )}
                  <button 
                    className="nav-mobile-link" 
                    onClick={() => { logout(); navigate('/'); setMobileMenuOpen(false); }}
                    style={{ color: '#ef4444' }}
                  >
                    Cerrar sesión
                  </button>
                </>
              )}
            </div>
          )}


        </nav>
      </>,
      document.body
    );
  };

  return (
    <header className="navbar-container">
      <div className="nav-content">
        <div className="nav-left">
          <Link to="/" className="nav-logo" aria-label="Soledad Conecta Inicio">
            <span className="nav-logo-text-soledad">SOLEDAD</span>
            <span className="nav-logo-text-conecta">CONECTA</span>
          </Link>
        </div>

        {isDashboardView ? (
          <nav className="nav-center-menu nav-dashboard-mode" aria-label="Navegación del panel">
            <div className="dashboard-indicator">
              {isAdminView ? <LayoutDashboard size={16} /> : <Store size={16} />}
              <span className="dashboard-indicator-text">
                {isAdminView ? 'Admin' : 'Mi Negocio'}
              </span>
            </div>
            <div className="dashboard-divider"></div>
            <Link to="/" className="nav-link dashboard-back-link">
              <ShoppingBag size={14} /> Vitrina
            </Link>
          </nav>
        ) : (
          <nav className="nav-center-menu" aria-label="Navegación principal">
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
              Inicio
            </Link>

            <Link to="/productos" className={`nav-link ${location.pathname === '/productos' ? 'active' : ''}`}>
              Productos
            </Link>

            <Link to="/emprendimientos" className={`nav-link ${location.pathname === '/emprendimientos' ? 'active' : ''}`}>
              Emprendimientos
            </Link>

            <button 
              className="nav-link" 
              onClick={() => {
                setVenderStep(1);
                setShowVenderModal(true);
              }}
              aria-label="Información para vender"
            >
              Vender
            </button>

            <Link to="/pqrs" className={`nav-link ${location.pathname === '/pqrs' ? 'active' : ''}`}>
              Ayudas / PQR
            </Link>
          </nav>
        )}

        {/* Search Bar */}
        {!hideSearch && (
          <div className="nav-search-wrapper">
            <SearchBar 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              onSubmit={handleSearch} 
              placeholder="Buscar productos..."
            />
          </div>
        )}

        {/* Actions */}
        <div className="nav-actions">
          <div className="nav-actions-panel">
            <button onClick={toggleTheme} className="theme-toggle-btn" aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <div className={`role-switcher-dropdown ${userMenuOpen ? 'open' : ''}`}>
              {isGuest ? (
                <Link
                  to="/login"
                  className="user-menu-btn user-menu-btn-link"
                  aria-label="Iniciar sesión"
                >
                  <User size={16} aria-hidden />
                  <span className="user-name-text">Iniciar sesión</span>
                </Link>
              ) : (
                <button
                  type="button"
                  className="user-menu-btn"
                  onClick={() => setUserMenuOpen((open) => !open)}
                  aria-haspopup="true"
                  aria-expanded={userMenuOpen}
                >
                  <User size={14} aria-hidden />
                  <span className="user-name-text">{currentUser.name}</span>
                  <ChevronDown size={14} className={`user-chevron ${userMenuOpen ? 'open' : ''}`} aria-hidden />
                </button>
              )}
              {(currentUser || showGuestDropdown) && userMenuOpen && (
                <div className="dropdown-menu" role="menu">
                  {isAdminRole(currentUser?.role) && (
                    <>
                      <div className="dropdown-title">Administración</div>
                      {currentUser.email ? (
                        <div className="dropdown-email">{currentUser.email}</div>
                      ) : null}
                      <Link to="/admin" className="dropdown-nav-link">
                        <LayoutDashboard size={16} aria-hidden />
                        Panel de control
                      </Link>
                      <Link to="/admin/metrics" className="dropdown-nav-link dropdown-nav-link-sub">
                        Métricas
                      </Link>
                    </>
                  )}
                  {isMerchantRole(currentUser?.role) && (
                    <>
                      <div className="dropdown-title">Tu emprendimiento</div>
                      {currentUser.email ? (
                        <div className="dropdown-email">{currentUser.email}</div>
                      ) : null}
                      <Link to="/entrepreneur" className="dropdown-nav-link">
                        <Store size={16} aria-hidden />
                        Mi negocio
                      </Link>
                    </>
                  )}
                  {currentUser && (
                    <button
                      type="button"
                      className="dropdown-logout-btn"
                      onClick={() => {
                        logout();
                        navigate('/');
                      }}
                    >
                      Cerrar sesión
                    </button>
                  )}
                  {showGuestDropdown && users.length > 0 && (
                    <>
                      <div className="dropdown-title">Modo demo (local)</div>
                      {users.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          className={
                            currentUser?.id === u.id && !getAuthToken() ? 'active' : ''
                          }
                          onClick={() => {
                            loginAs(u.id);
                            navigate(isAdminRole(u.role) ? '/admin' : '/entrepreneur');
                          }}
                        >
                          {u.name} ({u.role})
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Hamburger Button */}
          <button 
            className="nav-hamburger" 
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={mobileMenuOpen}
            aria-controls="navbar-mobile-menu"
          >
            <Menu size={24} />
          </button>
        </div>

        {/* Mobile Menu Portal */}
        {renderMobileMenu()}

        <Modal
          isOpen={showVenderModal}
          onClose={() => setShowVenderModal(false)}
          title="¿Cómo vender en Soledad Conecta?"
          maxWidth="600px"
        >
          <div className="vender-modal-content">
            <div className="vender-steps-indicator">
              {[1, 2, 3, 4].map(step => (
                <div 
                  key={step} 
                  className={`step-dot ${venderStep === step ? 'active' : ''} ${venderStep > step ? 'completed' : ''}`}
                />
              ))}
            </div>

            <div className="vender-step-body">
              {venderStep === 1 && (
                <div className="step-content">
                  <div className="step-icon-circle"><Store size={36} /></div>
                  <h3>Paso 1: Registro ante la Alcaldía</h3>
                  <p>Para garantizar la seguridad de nuestros compradores, todos los comercios deben estar registrados ante la Alcaldía de Soledad.</p>
                  <p className="step-detail">Debes acercarte a la Secretaría de Comercio con tu documento de identidad y RUT.</p>
                </div>
              )}
              {venderStep === 2 && (
                <div className="step-content">
                  <div className="step-icon-circle"><HelpCircle size={36} /></div>
                  <h3>Paso 2: Capacitación Digital</h3>
                  <p>Una vez registrado, recibirás una invitación para una sesión corta de capacitación sobre cómo gestionar tu vitrina virtual.</p>
                  <p className="step-detail">Aprenderás a subir fotos de calidad y a responder solicitudes de clientes.</p>
                </div>
              )}
              {venderStep === 3 && (
                <div className="step-content">
                  <div className="step-icon-circle"><ShoppingBag size={36} /></div>
                  <h3>Paso 3: Creación de Cuenta</h3>
                  <p>Nuestro equipo creará tus credenciales de acceso. Podrás ingresar y configurar el nombre de tu emprendimiento y su historia.</p>
                </div>
              )}
              {venderStep === 4 && (
                <div className="step-content">
                  <div className="step-icon-circle"><Sun size={36} /></div>
                  <h3>Paso 4: ¡A vender!</h3>
                  <p>¡Listo! Tus productos aparecerán en la vitrina principal y podrás empezar a conectar con clientes de toda la región.</p>
                  <div className="vender-contact-box">
                    <strong>¿Tienes dudas?</strong>
                    <p>Escríbenos a: soporte@soledad.gov.co</p>
                  </div>
                </div>
              )}
            </div>

            <div className="vender-footer-actions">
              {venderStep > 1 && (
                <Button variant="outline" onClick={() => setVenderStep(s => s - 1)}>
                  Anterior
                </Button>
              )}
              {venderStep < 4 ? (
                <Button 
                  variant="accent" 
                  onClick={() => setVenderStep(s => s + 1)}
                  style={{ marginLeft: 'auto' }}
                >
                  Siguiente
                </Button>
              ) : (
                <Button 
                  variant="accent" 
                  onClick={() => setShowVenderModal(false)}
                  style={{ marginLeft: 'auto' }}
                >
                  Entendido
                </Button>
              )}
            </div>
          </div>
        </Modal>
      </div>
    </header>
  );
};

export default Navbar;