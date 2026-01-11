import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import EditVideoModal from '../components/EditVideoModal';
import AddVideoModal from '../components/AddVideoModal';
import { contentService, Content } from '../services/content';
import { toast } from 'sonner';
import { 
  Plus,
  Edit, 
  Trash2, 
  Eye, 
  Search, 
  Filter,
  Loader2,
  Play,
  Clock,
  Star,
  AlertTriangle
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const ContentManagement = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [content, setContent] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Todos');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [editingVideo, setEditingVideo] = useState<Content | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const difficulties = ['Todos', 'Principiante', 'Intermedio', 'Avanzado'];

  // Verificar si es administrador
  useEffect(() => {
    if (!user?.is_admin) {
      toast.error('No tienes permisos para acceder a esta página');
      window.location.href = '/dashboard';
    }
  }, [user]);

  // Cargar contenido
  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoading(true);
        const contentData = await contentService.getAllContent(50);
        setContent(contentData);
        setError(null);
      } catch (err) {
        console.error('Error loading content:', err);
        setError('Error al cargar el contenido');
        toast.error('Error al cargar el contenido');
      } finally {
        setLoading(false);
      }
    };

    if (user?.is_admin) {
      loadContent();
    }
  }, [user]);

  // Función para refrescar status de videos pendientes/subiendo
  const refreshPendingContent = async () => {
    try {
      const pendingItems = content.filter(item => 
        item.status === 'pending' || item.status === 'uploading'
      );
      
      if (pendingItems.length > 0) {
        const updatedContent = await contentService.getAllContent(50);
        setContent(updatedContent);
      }
    } catch (error) {
      console.error('Error refreshing content status:', error);
    }
  };

  // Auto-refresh cada 5 segundos para videos pendientes
  useEffect(() => {
    const interval = setInterval(refreshPendingContent, 5000);
    return () => clearInterval(interval);
  }, [content]);

  // Filtrar contenido
  const filteredContent = content.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = selectedDifficulty === 'Todos' || 
                             item.difficulty_level === selectedDifficulty.toLowerCase();
    return matchesSearch && matchesDifficulty;
  });

  // Manejar eliminación
  const handleDelete = async (contentId: number) => {
    try {
      await contentService.deleteContent(contentId);
      setContent(prev => prev.filter(item => item.id !== contentId));
      setDeleteConfirm(null);
      toast.success('Video eliminado correctamente');
    } catch (error) {
      console.error('Error deleting content:', error);
      toast.error('Error al eliminar el video');
    }
  };

  // Manejar actualización de video
  const handleVideoUpdate = (updatedVideo: Content) => {
    setContent(prev => prev.map(item => 
      item.id === updatedVideo.id ? updatedVideo : item
    ));
  };

  // Manejar creación de video
  const handleVideoCreate = (newVideo: Content) => {
    setContent(prev => [newVideo, ...prev]);
  };

  // Obtener color de dificultad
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

  // Formatear duración
  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}min` : `${hours}h`;
  };

  if (!user?.is_admin) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <div className="flex">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <div className="flex-1 p-6">
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <div className="flex-1 p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Gestión de Contenido</h1>
                <p className="text-muted-foreground mt-2">
                  Administra todos los videos y contenido de la plataforma
                </p>
              </div>
              <Button 
                className="gradient-primary"
                onClick={() => setShowAddModal(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Video
              </Button>
            </div>
          </div>

          {/* Filtros */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Buscar videos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Dificultad" />
              </SelectTrigger>
              <SelectContent>
                {difficulties.map((difficulty) => (
                  <SelectItem key={difficulty} value={difficulty}>
                    {difficulty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Videos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{content.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Videos Destacados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{content.filter(c => c.is_featured).length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Videos Activos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{content.filter(c => c.is_active).length}</div>
              </CardContent>
            </Card>
          </div>

          {/* Lista de Videos */}
          <div className="space-y-4">
            {filteredContent.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <AlertTriangle className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No se encontraron videos</h3>
                  <p className="text-muted-foreground text-center">
                    {searchTerm || selectedDifficulty !== 'Todos' 
                      ? 'Intenta ajustar los filtros de búsqueda'
                      : 'No hay videos disponibles en la plataforma'
                    }
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredContent.map((item) => (
                <Card key={item.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Thumbnail */}
                      <div className="lg:w-64 flex-shrink-0">
                        <div className="aspect-video bg-muted rounded-lg overflow-hidden relative">
                          <img 
                            src={item.thumbnail_url || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop'}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                            <Play className="w-8 h-8 text-white" />
                          </div>
                          {item.is_featured && (
                            <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground">
                              Destacado
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Información */}
                      <div className="flex-1">
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-foreground mb-2">
                              {item.title}
                            </h3>
                            <p className="text-muted-foreground mb-4 line-clamp-2">
                              {item.description}
                            </p>
                            
                            <div className="flex flex-wrap items-center gap-4 text-sm">
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4 text-muted-foreground" />
                                <span className="text-muted-foreground">
                                  {formatDuration(item.duration)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Badge 
                                  variant={item.status === 'available' ? 'default' : 
                                          item.status === 'pending' ? 'secondary' : 
                                          item.status === 'uploading' ? 'outline' : 'destructive'}
                                >
                                  {item.status === 'available' ? 'Disponible' :
                                   item.status === 'pending' ? 'Pendiente' :
                                   item.status === 'uploading' ? 'Subiendo' : 'Error'}
                                </Badge>
                              </div>
                              <Badge className={getDifficultyColor(item.difficulty_level)}>
                                {item.difficulty_level}
                              </Badge>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-primary fill-current" />
                                <span className="text-muted-foreground">4.8</span>
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {item.category_name}
                              </Badge>
                            </div>
                          </div>

                          {/* Acciones */}
                          <div className="flex flex-col sm:flex-row gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`/video/${item.id}`, '_blank')}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              Ver
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingVideo(item)}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Editar
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => setDeleteConfirm(item.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Eliminar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Modal de Confirmación de Eliminación */}
          {deleteConfirm && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <Card className="w-full max-w-md mx-4">
                <CardHeader>
                  <CardTitle className="text-destructive">Confirmar Eliminación</CardTitle>
                  <CardDescription>
                    ¿Estás seguro de que quieres eliminar este video? Esta acción no se puede deshacer.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setDeleteConfirm(null)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleDelete(deleteConfirm)}
                  >
                    Eliminar
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Modal de Edición */}
          {editingVideo && (
            <EditVideoModal
              video={editingVideo}
              isOpen={!!editingVideo}
              onClose={() => setEditingVideo(null)}
              onSave={handleVideoUpdate}
            />
          )}

          {/* Modal de Agregar Video */}
          {showAddModal && (
            <AddVideoModal
              isOpen={showAddModal}
              onClose={() => setShowAddModal(false)}
              onSave={handleVideoCreate}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentManagement;