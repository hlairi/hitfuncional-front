import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ContentCard from '../components/ContentCard';
import { BookOpen, Play, Clock, Users, Search, Filter, Loader2 } from 'lucide-react';
import { contentService, Content, Category } from '../services/content';
import { toast } from 'sonner';

const Content = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Todos');
  const [featuredContent, setFeaturedContent] = useState<Content[]>([]);
  const [allContent, setAllContent] = useState<Content[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  const difficulties = ['Todos', 'Principiante', 'Intermedio', 'Avanzado'];

  // Cargar datos del backend
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [featuredData, allContentData, categoriesData] = await Promise.all([
          contentService.getFeaturedContent(8),
          contentService.getAllContent(20),
          contentService.getCategories()
        ]);
        
        setFeaturedContent(featuredData);
        setAllContent(allContentData);
        setCategories(categoriesData);
        setError(null);
      } catch (err) {
        console.error('Error loading content:', err);
        setError('Error al cargar el contenido');
        toast.error('Error al cargar el contenido');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Función para buscar contenido
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      // Si no hay término de búsqueda, recargar todo el contenido
      try {
        setLoading(true);
        const [featuredData, allContentData] = await Promise.all([
          contentService.getFeaturedContent(8),
          contentService.getAllContent(20)
        ]);
        setFeaturedContent(featuredData);
        setAllContent(allContentData);
      } catch (err) {
        toast.error('Error al buscar contenido');
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      setLoading(true);
      const searchResults = await contentService.searchContent(searchTerm, 20);
      setFeaturedContent([]);
      setAllContent(searchResults);
    } catch (err) {
      toast.error('Error al buscar contenido');
    } finally {
      setLoading(false);
    }
  };

  const filteredAllContent = allContent.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || item.category_name === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'Todos' || item.difficulty_level === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex min-h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
              <div className="mb-4 lg:mb-0">
                <h1 className="text-3xl font-bold text-foreground mb-2">Contenido de Entrenamiento</h1>
                <p className="text-muted-foreground">
                  Descubre entrenamientos diseñados para todos los niveles y objetivos.
                </p>
              </div>
              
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
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  className="w-full pl-10 pr-12 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
                <button
                  onClick={handleSearch}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-muted rounded transition-colors"
                >
                  <Search className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              
              <div className="flex gap-4">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="pl-10 pr-8 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors appearance-none min-w-[140px]"
                  >
                    <option value="Todos">Todos</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.name}>{category.name}</option>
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
                    <p className="text-2xl font-bold text-foreground">{allContent.length}</p>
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
                    <p className="text-2xl font-bold text-foreground">{featuredContent.length}</p>
                    <p className="text-sm text-muted-foreground">Destacados</p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {Math.floor(allContent.reduce((total, item) => total + (item.duration || 0), 0) / 60)}min
                    </p>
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
                    <p className="text-2xl font-bold text-foreground">{categories.length}</p>
                    <p className="text-sm text-muted-foreground">Categorías</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Results counter */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-muted-foreground">
                Mostrando {filteredAllContent.length} de {allContent.length} entrenamientos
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

            {/* Loading State */}
            {loading && (
              <div className="text-center py-16">
                <div className="w-24 h-24 gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="w-12 h-12 text-white animate-spin" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Cargando contenido...</h3>
                <p className="text-muted-foreground">
                  Estamos preparando los mejores entrenamientos para ti.
                </p>
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-destructive/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="w-12 h-12 text-destructive" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Error al cargar contenido</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  {error}
                </p>
                <button 
                  onClick={() => window.location.reload()}
                  className="gradient-primary text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
                >
                  Reintentar
                </button>
              </div>
            )}

            {/* Featured Content Section */}
            {!loading && !error && featuredContent.length > 0 && !searchTerm && (
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-foreground">Destacados</h2>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                    <span className="text-sm text-muted-foreground">Contenido seleccionado para ti</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {featuredContent.map((item) => (
                    <ContentCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}

            {/* All Content Section */}
            {!loading && !error && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-foreground">
                    {searchTerm ? 'Resultados de búsqueda' : 'Todo el contenido'}
                  </h2>
                  {!searchTerm && (
                    <span className="text-sm text-muted-foreground">
                      {filteredAllContent.length} entrenamientos disponibles
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-8">
                  {filteredAllContent.map((item) => (
                    <ContentCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}

            {filteredAllContent.length === 0 && !loading && !error && (
              <div className="text-center py-16">
                <div className="w-24 h-24 gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 opacity-20">
                  <Search className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">No se encontraron entrenamientos</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  {searchTerm 
                    ? `No hay resultados para "${searchTerm}". Intenta con otros términos.`
                    : 'Intenta ajustar tus filtros de búsqueda o explora otras categorías disponibles.'
                  }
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