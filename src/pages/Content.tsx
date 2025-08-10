import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { BookOpen, Play, Clock, Users, Plus, Search } from 'lucide-react';

const Content = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const contentItems = [
    {
      id: 1,
      title: 'Entrenamiento Funcional Básico',
      description: 'Introducción a los movimientos funcionales fundamentales',
      duration: '45 min',
      students: 234,
      type: 'Video',
      difficulty: 'Principiante',
    },
    {
      id: 2,
      title: 'HIIT Avanzado',
      description: 'Entrenamiento de alta intensidad para usuarios experimentados',
      duration: '30 min',
      students: 156,
      type: 'Video',
      difficulty: 'Avanzado',
    },
    {
      id: 3,
      title: 'Nutrición Deportiva',
      description: 'Guía completa sobre alimentación para el rendimiento',
      duration: '60 min',
      students: 189,
      type: 'Artículo',
      difficulty: 'Intermedio',
    },
    {
      id: 4,
      title: 'Rehabilitación de Lesiones',
      description: 'Ejercicios para la recuperación y prevención de lesiones',
      duration: '40 min',
      students: 98,
      type: 'Video',
      difficulty: 'Intermedio',
    },
    {
      id: 5,
      title: 'Flexibilidad y Movilidad',
      description: 'Rutinas de estiramiento y movilidad articular',
      duration: '25 min',
      students: 267,
      type: 'Video',
      difficulty: 'Principiante',
    },
    {
      id: 6,
      title: 'Programación de Entrenamientos',
      description: 'Cómo estructurar y planificar rutinas efectivas',
      duration: '50 min',
      students: 145,
      type: 'Curso',
      difficulty: 'Avanzado',
    },
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Principiante':
        return 'text-primary bg-primary/20';
      case 'Intermedio':
        return 'text-accent bg-accent/20';
      case 'Avanzado':
        return 'text-orange-400 bg-orange-400/20';
      default:
        return 'text-muted-foreground bg-muted/20';
    }
  };

  const filteredContent = contentItems.filter(item =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Contenido de Entrenamiento</h1>
                <p className="text-muted-foreground">
                  Explora y gestiona todo el contenido educativo de la plataforma.
                </p>
              </div>
              
              {user?.is_admin && (
                <button className="mt-4 sm:mt-0 flex items-center space-x-2 px-4 py-2 gradient-primary text-white rounded-lg hover:opacity-90 transition-opacity">
                  <Plus className="w-4 h-4" />
                  <span>Agregar Contenido</span>
                </button>
              )}
            </div>

            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar contenido..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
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

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredContent.map((item) => (
                <div key={item.id} className="glass-card p-6 hover:border-primary/50 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
                      {item.type === 'Video' ? (
                        <Play className="w-6 h-6 text-white" />
                      ) : (
                        <BookOpen className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(item.difficulty)}`}>
                      {item.difficulty}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{item.duration}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4" />
                      <span>{item.students}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button className="flex-1 py-2 px-4 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity text-sm">
                      Ver Contenido
                    </button>
                    {user?.is_admin && (
                      <button className="py-2 px-4 border border-border rounded-lg hover:bg-muted/50 transition-colors text-sm">
                        Editar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filteredContent.length === 0 && (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No se encontró contenido</h3>
                <p className="text-muted-foreground">
                  No hay contenido que coincida con tu búsqueda.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Content;