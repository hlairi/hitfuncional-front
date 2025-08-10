import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ContentCard from '../components/ContentCard';
import { BookOpen, Play, Clock, Users, Plus, Search, Filter } from 'lucide-react';

const Content = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Todos');

  const contentItems = [
    {
      id: 1,
      title: "Entrenamiento HIIT - Nivel Principiante",
      description: "Rutina completa de 20 minutos para quemar calorías y mejorar resistencia cardiovascular.",
      thumbnail: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop",
      duration: "20 min",
      category: "HIIT",
      difficulty: "Principiante"
    },
    {
      id: 2,
      title: "Yoga para Flexibilidad",
      description: "Sesión de yoga suave para mejorar flexibilidad y relajación muscular.",
      thumbnail: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=225&fit=crop",
      duration: "45 min",
      category: "Yoga",
      difficulty: "Intermedio"
    },
    {
      id: 3,
      title: "Entrenamiento de Fuerza - Piernas",
      description: "Rutina intensa para fortalecer y tonificar los músculos de las piernas.",
      thumbnail: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop",
      duration: "35 min",
      category: "Fuerza",
      difficulty: "Avanzado"
    },
    {
      id: 4,
      title: "Cardio Dance - Zumba",
      description: "Baile energético para quemar calorías mientras te diviertes.",
      thumbnail: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=225&fit=crop",
      duration: "30 min",
      category: "Dance",
      difficulty: "Principiante"
    },
    {
      id: 5,
      title: "Meditación Guiada",
      description: "Sesión de meditación para reducir estrés y mejorar concentración.",
      thumbnail: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop",
      duration: "15 min",
      category: "Meditación",
      difficulty: "Todos"
    },
    {
      id: 6,
      title: "Entrenamiento Funcional",
      description: "Ejercicios funcionales para mejorar movilidad y fuerza general.",
      thumbnail: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=225&fit=crop",
      duration: "40 min",
      category: "Funcional",
      difficulty: "Intermedio"
    },
    {
      id: 7,
      title: "Pilates Core",
      description: "Fortalece tu core con ejercicios de pilates tradicionales y modernos.",
      thumbnail: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=225&fit=crop",
      duration: "35 min",
      category: "Pilates",
      difficulty: "Intermedio"
    },
    {
      id: 8,
      title: "Cardio Boxeo",
      description: "Combina técnicas de boxeo con cardio para un entrenamiento completo.",
      thumbnail: "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=400&h=225&fit=crop",
      duration: "45 min",
      category: "Boxeo",
      difficulty: "Avanzado"
    }
  ];

  const categories = ['Todos', 'HIIT', 'Yoga', 'Fuerza', 'Dance', 'Meditación', 'Funcional', 'Pilates', 'Boxeo'];
  const difficulties = ['Todos', 'Principiante', 'Intermedio', 'Avanzado'];

  const filteredContent = contentItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || item.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'Todos' || item.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
              <div className="mb-4 lg:mb-0">
                <h1 className="text-3xl font-bold text-foreground mb-2">Contenido de Entrenamiento</h1>
                <p className="text-muted-foreground">
                  Descubre entrenamientos diseñados para todos los niveles y objetivos.
                </p>
              </div>
              
              {user?.is_admin && (
                <button className="flex items-center space-x-2 px-4 py-2 gradient-primary text-white rounded-lg hover:opacity-90 transition-opacity">
                  <Plus className="w-4 h-4" />
                  <span>Agregar Contenido</span>
                </button>
              )}
            </div>

            {/* Filters */}
            <div className="flex flex-col lg:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar entrenamientos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
              </div>
              
              <div className="flex gap-4">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="pl-10 pr-8 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors appearance-none min-w-[140px]"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="px-4 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors appearance-none min-w-[140px]"
                >
                  {difficulties.map(difficulty => (
                    <option key={difficulty} value={difficulty}>{difficulty}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Content Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="glass-card p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">42</p>
                    <p className="text-sm text-muted-foreground">Total Contenido</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 gradient-accent rounded-lg flex items-center justify-center">
                    <Play className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">28</p>
                    <p className="text-sm text-muted-foreground">Videos</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">18h</p>
                    <p className="text-sm text-muted-foreground">Duración Total</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">1.2k</p>
                    <p className="text-sm text-muted-foreground">Estudiantes</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Results counter */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                Mostrando {filteredContent.length} de {contentItems.length} entrenamientos
              </p>
              <div className="text-sm text-muted-foreground">
                {selectedCategory !== 'Todos' && (
                  <span className="bg-primary/20 text-primary px-2 py-1 rounded mr-2">
                    {selectedCategory}
                  </span>
                )}
                {selectedDifficulty !== 'Todos' && (
                  <span className="bg-accent/20 text-accent px-2 py-1 rounded">
                    {selectedDifficulty}
                  </span>
                )}
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredContent.map((item) => (
                <ContentCard key={item.id} item={item} />
              ))}
            </div>

            {filteredContent.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 opacity-20">
                  <Search className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">No se encontraron entrenamientos</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Intenta ajustar tus filtros de búsqueda o explora otras categorías disponibles.
                </p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('Todos');
                    setSelectedDifficulty('Todos');
                  }}
                  className="gradient-primary text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
                >
                  Limpiar Filtros
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Content;