import React from 'react';
import { useNavigate } from 'react-router-dom';
import logoImage from '../assets/logo-hit-transparente.png';

interface HitLogoProps {
  className?: string;
}

const HitLogo: React.FC<HitLogoProps> = ({ className = '' }) => {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate('/dashboard');
  };

  return (
    <div className={`hit-logo-static ${className}`} onClick={handleLogoClick}>
      <img 
        src={logoImage} 
        alt="HIT" 
        className="hit-logo-image"
      />
    </div>
  );
};

export default HitLogo;