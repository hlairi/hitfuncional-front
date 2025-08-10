import { Play, Clock, Star } from 'lucide-react';

interface ContentCardProps {
  item: {
    id: number;
    title: string;
    description: string;
    thumbnail: string;
    duration: string;
    category: string;
    difficulty: string;
  };
}

const ContentCard = ({ item }: ContentCardProps) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'principiante':
        return 'text-primary bg-primary/20';
      case 'intermedio':
        return 'text-accent bg-accent/20';
      case 'avanzado':
        return 'text-orange-400 bg-orange-400/20';
      default:
        return 'text-muted-foreground bg-muted/20';
    }
  };

  const getCategoryColor = (category: string) => {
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
      default:
        return 'bg-muted';
    }
  };

  return (
    <div className="glass-card overflow-hidden hover:border-primary/50 transition-all duration-300 hover:scale-[1.02] group">
      <div className="relative aspect-video overflow-hidden">
        <img 
          src={item.thumbnail} 
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        
        {/* Play overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
            <Play className="w-8 h-8 text-primary ml-1" />
          </div>
        </div>
        
        {/* Duration badge */}
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded flex items-center space-x-1">
          <Clock className="w-3 h-3" />
          <span>{item.duration}</span>
        </div>
        
        {/* Category badge */}
        <div className={`absolute top-2 left-2 ${getCategoryColor(item.category)} text-white text-xs px-2 py-1 rounded font-medium`}>
          {item.category}
        </div>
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
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${getDifficultyColor(item.difficulty)}`}>
              {item.difficulty}
            </span>
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 text-primary fill-current" />
              <span className="text-xs text-muted-foreground">4.8</span>
            </div>
          </div>
          
          <button className="gradient-primary text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:opacity-90 hover:scale-105 flex items-center space-x-1">
            <Play className="w-3 h-3" />
            <span>Ver</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContentCard;