import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Home from './pages/Home';
import Search from './pages/Search';
import ProductDetails from './pages/ProductDetails';
import AdminDashboard from './pages/AdminDashboard';
import EntrepreneurDashboard from './pages/EntrepreneurDashboard';
import MetricsDashboard from './pages/MetricsDashboard';
import Pqrs from './pages/Pqrs';
import BusinessProfile from './pages/BusinessProfile';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/entrepreneur" element={<EntrepreneurDashboard />} />
              <Route path="/admin/metrics" element={<MetricsDashboard />} />
              <Route path="/pqrs" element={<Pqrs />} />
              <Route path="/business/:id" element={<BusinessProfile />} />

            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
