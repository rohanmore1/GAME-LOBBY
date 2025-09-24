import React, { useState, useEffect } from 'react';
import './ImageSlider.css';
import aviatorSlider from '../assets/avitior slider.jpeg';
import helixSlider from '../assets/helix slider.jpeg';

const ImageSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const slides = [
    {
      image: aviatorSlider
    },
    {
      image: helixSlider
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <section className="image-slider">
      <div className="slider-container">
        <div className="slider-wrapper">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`slide ${index === currentSlide ? 'active' : ''}`}
              style={{ backgroundImage: `url(${slide.image})` }}
            >
              <div className="slide-content">
                <div className="content-left">
                  <div className="game-logo-range">
                  </div>
                </div>
              </div>
            </div>
            
          ))}
        </div>
      </div>
    </section>
  );
};

export default ImageSlider; 