import React from 'react';
import { Play, Clock, Star, Heart } from 'lucide-react';
import { Content } from '../services/content';
import '../styles/content-cards.css';

interface ContentCardProps {
  item: Content;
}

const ContentCard = React.memo(({ item }: ContentCardProps) => {
  const getDifficultyColor = (difficulty?: string) => {
    if (!difficulty) return 'text-muted-foreground bg-muted/20';
    
    switch (difficulty.toLowerCase()) {
      case 'principiante':
      case 'beginner':
        return 'text-primary bg-primary/20';
      case 'intermedio':
      case 'intermediate':
        return 'text-accent bg-accent/20';
      case 'avanzado':
      case 'advanced':
        return 'text-orange-400 bg-orange-400/20';
      default:
        return 'text-muted-foreground bg-muted/20';
    }
  };

  const getCategoryColor = (category?: string) => {
    if (!category) return 'bg-muted';
    
    switch (category.toLowerCase()) {
      case 'hiit':
        return 'gradient-primary';
      case 'yoga':
        return 'bg-purple-500';
      case 'fuerza':
        return 'bg-red-500';
      case 'dance':
        return 'bg-pink-500';
      case 'meditación':
        return 'bg-indigo-500';
      case 'funcional':
        return 'gradient-accent';
      case 'entrenamiento funcional':
        return 'gradient-accent';
      case 'cardio hiit':
        return 'gradient-primary';
      case 'fuerza y potencia':
        return 'bg-red-500';
      case 'movilidad y flexibilidad':
        return 'bg-purple-500';
      case 'core y estabilidad':
        return 'bg-orange-500';
      case 'recuperación activa':
        return 'bg-indigo-500';
      case 'entrenamiento en casa':
        return 'bg-green-500';
      case 'técnicas avanzadas':
        return 'bg-red-600';
      default:
        return 'bg-muted';
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}min` : `${hours}h`;
  };

  const getThumbnailUrl = (item: Content) => {
    return item.thumbnail_url || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop';
  };

  const handleCardClick = () => {
    window.location.href = `/video/${item.id}`;
  };


  return (
    <div
      className="glass-card overflow-hidden hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 hover:scale-[1.02] active:scale-[0.98] group content-card-hover card-shadow-hover cursor-pointer clickable-card card-hover-effect"
      onClick={handleCardClick}
      onMouseDown={(e) => e.preventDefault()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
      aria-label={`Abrir video: ${item.title}`}
    >
      <div className="relative aspect-video overflow-hidden pointer-events-none">
        <img
          src={getThumbnailUrl(item)}
          alt={`Miniatura de ${item.title}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 image-zoom pointer-events-none"
          draggable="false"
        />
        
        {/* Play overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center">
          <div className="w-20 h-20 glass-overlay rounded-full flex items-center justify-center border border-white/20 shadow-2xl transform scale-0 group-hover:scale-100 transition-all duration-500 play-button-container">
            <div className="w-16 h-16 glass-overlay rounded-full flex items-center justify-center border border-white/30">
              <Play className="w-8 h-8 text-white ml-1 drop-shadow-lg" />
            </div>
          </div>
        </div>
        
        {/* Click indicator */}
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
        
        {/* Duration badge */}
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded flex items-center space-x-1">
          <Clock className="w-3 h-3" />
                <span>{formatDuration(item.duration)}</span>
        </div>
        
        {/* Category badge */}
        {item.category_name && (
          <div className={`absolute top-2 left-2 ${getCategoryColor(item.category_name)} text-white text-xs px-2 py-1 rounded font-medium floating-badge`}>
            {item.category_name}
          </div>
        )}

        {/* Progress indicator */}
        {item.user_progress && item.user_progress.progress_percentage > 0 && (
          <div className="absolute bottom-2 left-2 bg-primary text-white text-xs px-2 py-1 rounded font-medium">
            {item.user_progress.progress_percentage}% completado
          </div>
        )}

      </div>
      
      <div className="p-4">
        <h3 className="text-foreground font-semibold text-lg mb-2 line-clamp-2 leading-tight">
          {item.title}
        </h3>
        <p className="text-muted-foreground text-sm mb-3 line-clamp-2 leading-relaxed">
          {item.description}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {item.difficulty_level && (
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${getDifficultyColor(item.difficulty_level)}`}>
                {item.difficulty_level}
              </span>
            )}
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 text-primary fill-current" />
              <span className="text-xs text-muted-foreground">4.8</span>
            </div>
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevenir que se propague al contenedor padre
              window.location.href = `/video/${item.id}`;
            }}
            className="gradient-primary text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:opacity-90 hover:scale-105 hover:shadow-lg hover:shadow-primary/25 flex items-center space-x-1"
            aria-label={`Ver video: ${item.title}`}
          >
            <Play className="w-3 h-3" />
            <span>Ver</span>
          </button>
        </div>
      </div>
    </div>
  );
});

ContentCard.displayName = 'ContentCard';

export default ContentCard;