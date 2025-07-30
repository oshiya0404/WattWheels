import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Home.css';

const Home = () => {
  const features = [
    {
      title: 'Trusted Brands',
      description: 'Shop top-rated electric vehicles from manufacturers you know and trust.'
    },
    {
      title: 'Long Range',
      description: 'Drive further with advanced battery technology and nationwide charging.'
    },
    {
      title: 'Save Money',
      description: 'Cut fuel costs and enjoy lower maintenance with electric power.'
    },
    {
      title: 'Easy Financing',
      description: 'Flexible payment options to fit your budget and lifestyle.'
    },
    {
      title: 'Full Support',
      description: 'Complete warranty coverage and 24/7 customer service.'
    },
    {
      title: 'Fast Charging',
      description: 'Charge at home or use thousands of public charging stations.'
    }
  ];


  return (
    <div className="home">
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">WattWheels</div>
            <h1 className="hero-title">Your Next Car is Electric</h1>
            <p className="hero-description">
              Discover the perfect electric vehicle with easy financing, trusted brands, and complete support.
            </p>
            <div className="hero-buttons">
              <Link to="/products" className="btn btn-primary btn-large">
                Browse Cars
              </Link>
              <Link to="/hot-deals" className="btn btn-outline btn-large">
                View Deals
              </Link>
            </div>
          </div>
        </div>
      </section>


      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose Electric</h2>
            <p className="section-subtitle">
              Everything you need for a smooth transition to electric driving
            </p>
          </div>
          
          <div className="feature-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-content">
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Go Electric?</h2>
            <p>Join thousands of drivers making the smart choice for their wallet and the planet.</p>
            <div className="cta-buttons">
              <Link to="/products" className="btn btn-primary btn-large">
                Find Your Car
              </Link>
              <Link to="/loan-calculator" className="btn btn-outline btn-large">
                Calculate Payment
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home; 