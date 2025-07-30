import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useFetch } from '../hooks/useApi';
import '../styles/Products.css';

const Products = () => {
  const [filters, setFilters] = useState({
    category: '',
    priceRange: '',
    sortBy: 'name'
  });
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [processingCart, setProcessingCart] = useState({});

  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const { data: products, loading, error, reload } = useFetch('/api/products');

  useEffect(() => {
    if (products) {
      const uniqueCategories = [...new Set(products.map(p => p.category))];
      setCategories(uniqueCategories);
    }
  }, [products]);

  const filterAndSortProducts = () => {
    if (!products) return [];
    
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filters.category) {
      filtered = filtered.filter(product => product.category === filters.category);
    }

    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      filtered = filtered.filter(product => {
        const price = product.price;
        return max ? price >= min && price <= max : price >= min;
      });
    }

    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return filtered;
  };

  const getProductImage = (product) => {
    const productImageMap = {
      1: '/assets/images/testa%20model%203.jpg',
      2: '/assets/images/nissan%20leaf.jpg',
      3: '/assets/images/bmw%20i3.jpg',
      4: '/assets/images/tesla%20model%20y.jpg',
      5: '/assets/images/chev%20bolt%20ev.jpg',
      6: '/assets/images/audi%20etron.jpg',
      7: '/assets/images/ford%20mustang.jpg',
      8: '/assets/images/volkswagen%20id.jpg',
      9: '/assets/images/hyundai%20ioniq.jpg',
      10: '/assets/images/lucid%20air.png',
    };
    
    if (productImageMap[product.id]) {
      return productImageMap[product.id];
    }
    
    if (product.imageUrl) {
      return product.imageUrl.startsWith('http') ? product.imageUrl : encodeURI(product.imageUrl);
    }
    
    return '/assets/images/testa%20model%203.jpg';
  };
  
  const handleImageError = (e) => {
    e.target.src = '/assets/images/testa%20model%203.jpg';
  };

  const handleAddToCart = async (productId) => {
    if (!user) {
      const goToLogin = window.confirm('Please sign in to add items to your cart. Do you want to go to the login page?');
      if (goToLogin) {
        navigate('/login');
      }
      return;
    }

    setProcessingCart(prev => ({ ...prev, [productId]: true }));

    try {
      const result = await addToCart(productId, 1);
      
      const toast = document.createElement('div');
      toast.className = 'toast-notification ' + (result.success ? 'success' : 'error');
      toast.textContent = result.success ? '✅ Added to cart successfully!' : '❌ ' + (result.error || 'Failed to add to cart');
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => document.body.removeChild(toast), 300);
      }, 3000);
    } catch (error) {
      console.error('Add to cart error:', error);
    } finally {
      setProcessingCart(prev => ({ ...prev, [productId]: false }));
    }
  };

  const clearFilters = () => {
    setFilters({category: '', priceRange: '', sortBy: 'name'});
    setSearchTerm('');
  };

  const displayProducts = products ? filterAndSortProducts() : [];


  if (error) {
    return (
      <div className="products-page">
        <div className="container">
          <div className="error-container">
            <h3>Unable to load products</h3>
            <p>Something went wrong while loading our car collection.</p>
            <button onClick={reload} className="btn btn-primary">
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="products-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Electric Cars</h1>
          <p className="page-subtitle">
            Discover your perfect electric vehicle from our curated collection
          </p>
        </div>


        <div className="filters-horizontal">
          <div className="filters-header">
            <h3>Refine Your Search</h3>
            {(searchTerm || filters.category || filters.priceRange || filters.sortBy !== 'name') && (
              <button 
                onClick={clearFilters}
                className="clear-filters-btn"
              >
                Clear All
              </button>
            )}
          </div>
          
          <div className="filters-row">
            <div className="filter-group">
              <label>Search</label>
              <input
                type="text"
                placeholder="Search by make, model, or features"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
              />
            </div>

            <div className="filter-group">
              <label>Vehicle Type</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({...filters, category: e.target.value})}
                className="form-control"
              >
                <option value="">All Types</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Price Range</label>
              <select
                value={filters.priceRange}
                onChange={(e) => setFilters({...filters, priceRange: e.target.value})}
                className="form-control"
              >
                <option value="">Any Budget</option>
                <option value="0-30000">Under $30K</option>
                <option value="30000-60000">$30K - $60K</option>
                <option value="60000-100000">$60K - $100K</option>
                <option value="100000">Over $100K</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                className="form-control"
              >
                <option value="name">Name (A-Z)</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="products-main">
          <div className="products-header">
            <div className="results-info">
              <p className="products-count">
                {displayProducts.length} vehicle{displayProducts.length !== 1 ? 's' : ''} found
              </p>
              {(searchTerm || filters.category || filters.priceRange) && (
                <p className="filter-summary">
                  {searchTerm && `"${searchTerm}" • `}
                  {filters.category && `${filters.category} • `}
                  {filters.priceRange && `${filters.priceRange.includes('-') ? 
                    filters.priceRange.split('-').map(p => p === '0' ? 'Under $30K' : 
                      p === '30000' ? '$30K-$60K' : p === '60000' ? '$60K-$100K' : 'Over $100K').join(' - ') : 
                    'Over $100K'}`}
                </p>
              )}
            </div>
          </div>

          {displayProducts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-content">
                <h3>No vehicles found</h3>
                <p>
                  We couldn't find any cars matching your criteria. Try adjusting your filters or search terms.
                </p>
                <button 
                  onClick={clearFilters}
                  className="btn btn-primary"
                >
                  View All Cars
                </button>
              </div>
            </div>
          ) : (
            <div className="products-grid">
              {displayProducts.map(product => (
                <div key={product.id} className="product-card-vertical">
                  <div className="product-image-container">
                    <img 
                      src={getProductImage(product)} 
                      alt={product.name}
                      className="product-image-full"
                      onError={handleImageError}
                      loading="eager" 
                    />
                  </div>
                  
                  <div className="product-content">
                    {/* First Group: Tag, Name, Description */}
                    <div className="product-info-group">
                      <div className="product-category">{product.category}</div>
                      <h3 className="product-title">{product.name}</h3>
                      <p className="product-description">{product.description}</p>
                    </div>
                    
                    {/* Second Group: Price */}
                    <div className="product-price-group">
                      <div className="product-price">${product.price?.toLocaleString()}</div>
                    </div>
                    
                    {/* Third Group: Buttons */}
                    <div className="product-actions-group">
                      <div className="product-actions">
                        <Link to={`/product/${product.id}`} className="btn btn-secondary product-btn">
                          View Details
                        </Link>
                        <button 
                          onClick={() => handleAddToCart(product.id)}
                          className="btn btn-primary product-btn"
                          disabled={processingCart[product.id]}
                        >
                          {processingCart[product.id] ? (
                            <>
                              <span className="spinner-small"></span>
                              Adding...
                            </>
                          ) : (
                            'Add to Cart'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products; 