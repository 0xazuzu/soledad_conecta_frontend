import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchProducts } from '../services/api';
import './Search.css';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        // En una app real, podrías pasar la categoría a la API también
        const data = await searchProducts(query);
        
        // Filtro local adicional por categoría si se especificó
        const filteredData = category 
          ? data.filter(p => p.category === category)
          : data;
          
        setResults(filteredData);
      } catch (error) {
        console.error("Error al buscar productos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query, category]);

  return (
    <div className="search-page container">
      <header className="search-header">
        <h1>Resultados de Búsqueda</h1>
        <p>
          {query ? `Mostrando resultados para "${query}"` : 'Todos los productos'}
          {category && ` en la categoría "${category}"`}
        </p>
      </header>

      {loading ? (
        <div className="search-loading">Buscando...</div>
      ) : results.length > 0 ? (
        <div className="products-grid">
          {results.map((product) => (
            <Link to={`/product/${product.id}`} key={product.id} className="product-card">
              <div className="product-image-container">
                <img src={product.imageUrl} alt={product.title} className="product-image" />
              </div>
              <div className="product-content">
                <span className="product-category capitalize">{product.category}</span>
                <h3 className="product-title">{product.title}</h3>
                <p className="product-price">${product.price.toFixed(2)}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="search-empty">
          <h2>No encontramos resultados</h2>
          <p>Intenta buscar con otras palabras o navega por nuestras distintas categorías.</p>
        </div>
      )}
    </div>
  );
};

export default Search;
