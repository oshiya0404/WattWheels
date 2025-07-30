import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useApi';
import axios from 'axios';
import '../styles/CompareVehicles.css';

const CompareVehicles = () => {
  const [selectedVehicles, setSelectedVehicles] = useState({
    vehicle1: '',
    vehicle2: '',
    vehicle3: ''
  });
  

  const { data: basicProducts, loading, error } = useFetch('/api/products');
  const [products, setProducts] = useState([]);
  const [loadingMetadata, setLoadingMetadata] = useState(false);
  

  useEffect(() => {
    const extendVehicleData = async () => {
      if (!basicProducts) return;
      
      setLoadingMetadata(true);
      
      try {

        const enhancedProducts = basicProducts.map(product => {
          // Default specs based on vehicle category and price range
          let range = 0;
          let batterySize = 0;
          let chargingTime = '';
          let acceleration = 0;
          let topSpeed = 0;
          let driveType = '';
          let warranty = '';
          
          // Assign realistic values based on product ID or other attributes
          switch(product.id) {
            case 1:
              range = 358;
              batterySize = 82;
              chargingTime = '15-25 min (10-80%)';
              acceleration = 3.1;
              topSpeed = 162;
              driveType = 'RWD/AWD';
              warranty = '8 years / 120,000 miles';
              break;
            case 2: // Nissan Leaf
              range = 212;
              batterySize = 60;
              chargingTime = '40-60 min (10-80%)';
              acceleration = 7.1;
              topSpeed = 90;
              driveType = 'FWD';
              warranty = '8 years / 100,000 miles';
              break;
            case 3: // BMW i3
              range = 153;
              batterySize = 42.2;
              chargingTime = '45 min (10-80%)';
              acceleration = 6.9;
              topSpeed = 93;
              driveType = 'RWD';
              warranty = '8 years / 100,000 miles';
              break;
            case 4: // Tesla Model Y
              range = 330;
              batterySize = 75;
              chargingTime = '15-25 min (10-80%)';
              acceleration = 3.5;
              topSpeed = 155;
              driveType = 'AWD';
              warranty = '8 years / 120,000 miles';
              break;
            case 5: // Chevy Bolt EV
              range = 259;
              batterySize = 65;
              chargingTime = '30-40 min (10-80%)';
              acceleration = 6.5;
              topSpeed = 93;
              driveType = 'FWD';
              warranty = '8 years / 100,000 miles';
              break;
            case 6: // Audi e-tron
              range = 222;
              batterySize = 95;
              chargingTime = '30 min (10-80%)';
              acceleration = 5.5;
              topSpeed = 124;
              driveType = 'AWD';
              warranty = '8 years / 100,000 miles';
              break;
            case 7: // Ford Mustang Mach-E
              range = 300;
              batterySize = 88;
              chargingTime = '38 min (10-80%)';
              acceleration = 5.2;
              topSpeed = 130;
              driveType = 'RWD/AWD';
              warranty = '8 years / 100,000 miles';
              break;
            case 8: // Volkswagen ID.4
              range = 275;
              batterySize = 82;
              chargingTime = '30-40 min (10-80%)';
              acceleration = 7.5;
              topSpeed = 99;
              driveType = 'RWD/AWD';
              warranty = '8 years / 100,000 miles';
              break;
            case 9: // Hyundai Ioniq 5
              range = 303;
              batterySize = 77.4;
              chargingTime = '18 min (10-80%)';
              acceleration = 5.2;
              topSpeed = 115;
              driveType = 'RWD/AWD';
              warranty = '10 years / 100,000 miles';
              break;
            case 10: // Lucid Air
              range = 516;
              batterySize = 112;
              chargingTime = '20 min (10-80%)';
              acceleration = 2.5;
              topSpeed = 168;
              driveType = 'AWD';
              warranty = '8 years / 100,000 miles';
              break;
            default:
              // For any other vehicles, calculate based on category and price
              const isLuxury = product.price > 70000;
              const isSport = product.category?.toLowerCase().includes('sport');
              
              range = isLuxury ? 300 + Math.floor(Math.random() * 150) : 200 + Math.floor(Math.random() * 100);
              batterySize = isLuxury ? 90 + Math.floor(Math.random() * 30) : 60 + Math.floor(Math.random() * 30);
              chargingTime = isLuxury ? '15-30 min (10-80%)' : '30-45 min (10-80%)';
              acceleration = isSport ? 2.5 + Math.random() * 2 : 5 + Math.random() * 3;
              acceleration = Math.round(acceleration * 10) / 10; // Round to 1 decimal place
              topSpeed = isLuxury ? 130 + Math.floor(Math.random() * 40) : 90 + Math.floor(Math.random() * 40);
              driveType = isLuxury ? 'AWD' : (Math.random() > 0.5 ? 'RWD' : 'FWD');
              warranty = '8 years / 100,000 miles';
          }
          
          // Return enhanced product with additional metadata
          return {
            ...product,
            range,
            batterySize,
            chargingTime,
            acceleration,
            topSpeed,
            driveType,
            warranty
          };
        });
        
        setProducts(enhancedProducts);
      } catch (error) {
        console.error('Error enhancing vehicle data:', error);
      } finally {
        setLoadingMetadata(false);
      }
    };
    
    extendVehicleData();
  }, [basicProducts]);
  
  // Handle vehicle selection change
  const handleVehicleChange = (position, vehicleId) => {
    setSelectedVehicles(prev => ({
      ...prev,
      [position]: vehicleId
    }));
  };
  
  // Find a product by its ID
  const findProductById = (id) => {
    if (!products || !id) return null;
    return products.find(product => product.id.toString() === id.toString());
  };
  
  // Get selected product objects
  const selectedProducts = {
    vehicle1: findProductById(selectedVehicles.vehicle1),
    vehicle2: findProductById(selectedVehicles.vehicle2),
    vehicle3: findProductById(selectedVehicles.vehicle3)
  };
  
  // Function to handle product image paths and provide fallback if needed
  const getProductImage = (product) => {
    if (!product) return '/assets/images/testa%20model%203.jpg';
    
    // Map of product IDs to specific image filenames - URL encoded, absolute paths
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
    
    // Use the mapped image if available, otherwise use the URL from database or a default
    if (productImageMap[product.id]) {
      return productImageMap[product.id];
    }
    
    // Fallback to database imageUrl if it exists
    if (product.imageUrl) {
      return product.imageUrl.startsWith('http') ? product.imageUrl : encodeURI(product.imageUrl);
    }
    
    // Final fallback to default image (using Tesla Model 3 as default)
    return '/assets/images/testa%20model%203.jpg';
  };
  
  // Error handler for image loading failures
  const handleImageError = (e) => {
    e.target.src = '/assets/images/testa%20model%203.jpg';
  };

  // Reset all selections
  const handleResetComparison = () => {
    setSelectedVehicles({
      vehicle1: '',
      vehicle2: '',
      vehicle3: ''
    });
  };

  if (loading || loadingMetadata) {
    return (
      <div className="compare-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Loading vehicles...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="compare-page">
        <div className="container">
          <div className="error-container">
            <h3>Unable to load vehicles</h3>
            <p>Something went wrong while loading our car collection.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="compare-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Compare Vehicles</h1>
          <p className="page-subtitle">
            Compare up to 3 vehicles side by side to find your perfect electric car
          </p>
        </div>
        
        <div className="selection-container">
          <div className="selection-controls">
            <h3>Select Vehicles to Compare</h3>
            <button 
              onClick={handleResetComparison}
              className="btn btn-secondary reset-btn"
            >
              Reset Comparison
            </button>
          </div>
          
          <div className="vehicle-selectors">
            {['vehicle1', 'vehicle2', 'vehicle3'].map((position, index) => (
              <div key={position} className="vehicle-selector">
                <label htmlFor={position}>Vehicle {index + 1}</label>
                <select
                  id={position}
                  value={selectedVehicles[position]}
                  onChange={(e) => handleVehicleChange(position, e.target.value)}
                  className="form-control"
                >
                  <option value="">-- Select a Vehicle --</option>
                  {products && products.map(product => (
                    <option 
                      key={product.id} 
                      value={product.id}
                      disabled={
                        (selectedVehicles.vehicle1 === product.id.toString() && position !== 'vehicle1') ||
                        (selectedVehicles.vehicle2 === product.id.toString() && position !== 'vehicle2') ||
                        (selectedVehicles.vehicle3 === product.id.toString() && position !== 'vehicle3')
                      }
                    >
                      {product.name} - ${product.price?.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        <div className="comparison-table-container">
          <table className="comparison-table">
            <thead>
              <tr>
                <th className="feature-heading">Feature</th>
                <th className="vehicle-heading">Vehicle 1</th>
                <th className="vehicle-heading">Vehicle 2</th>
                <th className="vehicle-heading">Vehicle 3</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="feature-name">Image</td>
                <td>
                  {selectedProducts.vehicle1 && (
                    <div className="vehicle-image-container">
                      <img 
                        src={getProductImage(selectedProducts.vehicle1)} 
                        alt={selectedProducts.vehicle1.name}
                        className="vehicle-image"
                        onError={handleImageError} 
                      />
                    </div>
                  )}
                </td>
                <td>
                  {selectedProducts.vehicle2 && (
                    <div className="vehicle-image-container">
                      <img 
                        src={getProductImage(selectedProducts.vehicle2)} 
                        alt={selectedProducts.vehicle2.name}
                        className="vehicle-image"
                        onError={handleImageError} 
                      />
                    </div>
                  )}
                </td>
                <td>
                  {selectedProducts.vehicle3 && (
                    <div className="vehicle-image-container">
                      <img 
                        src={getProductImage(selectedProducts.vehicle3)} 
                        alt={selectedProducts.vehicle3.name}
                        className="vehicle-image"
                        onError={handleImageError} 
                      />
                    </div>
                  )}
                </td>
              </tr>
              <tr>
                <td className="feature-name">Model</td>
                <td>{selectedProducts.vehicle1?.name || '-'}</td>
                <td>{selectedProducts.vehicle2?.name || '-'}</td>
                <td>{selectedProducts.vehicle3?.name || '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Price</td>
                <td>{selectedProducts.vehicle1 ? `$${selectedProducts.vehicle1.price?.toLocaleString()}` : '-'}</td>
                <td>{selectedProducts.vehicle2 ? `$${selectedProducts.vehicle2.price?.toLocaleString()}` : '-'}</td>
                <td>{selectedProducts.vehicle3 ? `$${selectedProducts.vehicle3.price?.toLocaleString()}` : '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Type</td>
                <td>{selectedProducts.vehicle1?.category || '-'}</td>
                <td>{selectedProducts.vehicle2?.category || '-'}</td>
                <td>{selectedProducts.vehicle3?.category || '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Range</td>
                <td>{selectedProducts.vehicle1?.range ? `${selectedProducts.vehicle1.range} miles` : '-'}</td>
                <td>{selectedProducts.vehicle2?.range ? `${selectedProducts.vehicle2.range} miles` : '-'}</td>
                <td>{selectedProducts.vehicle3?.range ? `${selectedProducts.vehicle3.range} miles` : '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Battery</td>
                <td>{selectedProducts.vehicle1?.batterySize ? `${selectedProducts.vehicle1.batterySize} kWh` : '-'}</td>
                <td>{selectedProducts.vehicle2?.batterySize ? `${selectedProducts.vehicle2.batterySize} kWh` : '-'}</td>
                <td>{selectedProducts.vehicle3?.batterySize ? `${selectedProducts.vehicle3.batterySize} kWh` : '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Fast Charging</td>
                <td>{selectedProducts.vehicle1?.chargingTime || '-'}</td>
                <td>{selectedProducts.vehicle2?.chargingTime || '-'}</td>
                <td>{selectedProducts.vehicle3?.chargingTime || '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">0-60 mph</td>
                <td>{selectedProducts.vehicle1?.acceleration ? `${selectedProducts.vehicle1.acceleration} sec` : '-'}</td>
                <td>{selectedProducts.vehicle2?.acceleration ? `${selectedProducts.vehicle2.acceleration} sec` : '-'}</td>
                <td>{selectedProducts.vehicle3?.acceleration ? `${selectedProducts.vehicle3.acceleration} sec` : '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Top Speed</td>
                <td>{selectedProducts.vehicle1?.topSpeed ? `${selectedProducts.vehicle1.topSpeed} mph` : '-'}</td>
                <td>{selectedProducts.vehicle2?.topSpeed ? `${selectedProducts.vehicle2.topSpeed} mph` : '-'}</td>
                <td>{selectedProducts.vehicle3?.topSpeed ? `${selectedProducts.vehicle3.topSpeed} mph` : '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Drive Type</td>
                <td>{selectedProducts.vehicle1?.driveType || '-'}</td>
                <td>{selectedProducts.vehicle2?.driveType || '-'}</td>
                <td>{selectedProducts.vehicle3?.driveType || '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Battery Warranty</td>
                <td>{selectedProducts.vehicle1?.warranty || '-'}</td>
                <td>{selectedProducts.vehicle2?.warranty || '-'}</td>
                <td>{selectedProducts.vehicle3?.warranty || '-'}</td>
              </tr>
              <tr>
                <td className="feature-name">Description</td>
                <td>
                  <div className="description-cell">
                    {selectedProducts.vehicle1?.description || 'No description available'}
                  </div>
                </td>
                <td>
                  <div className="description-cell">
                    {selectedProducts.vehicle2?.description || 'No description available'}
                  </div>
                </td>
                <td>
                  <div className="description-cell">
                    {selectedProducts.vehicle3?.description || 'No description available'}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="feature-name">Actions</td>
                <td>
                  {selectedProducts.vehicle1 && (
                    <div className="comparison-actions">
                      <Link to={`/product/${selectedProducts.vehicle1.id}`} className="btn btn-black btn-sm">
                        View Details
                      </Link>
                    </div>
                  )}
                </td>
                <td>
                  {selectedProducts.vehicle2 && (
                    <div className="comparison-actions">
                      <Link to={`/product/${selectedProducts.vehicle2.id}`} className="btn btn-black btn-sm">
                        View Details
                      </Link>
                    </div>
                  )}
                </td>
                <td>
                  {selectedProducts.vehicle3 && (
                    <div className="comparison-actions">
                      <Link to={`/product/${selectedProducts.vehicle3.id}`} className="btn btn-black btn-sm">
                        View Details
                      </Link>
                    </div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="comparison-note">
          <p>
            Select vehicles from the dropdown menus above to compare their features side-by-side.
            {!selectedProducts.vehicle1 && !selectedProducts.vehicle2 && !selectedProducts.vehicle3 && (
              " You haven't selected any vehicles yet."
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CompareVehicles;
