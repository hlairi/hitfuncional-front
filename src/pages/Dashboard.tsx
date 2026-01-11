import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { contentService, Content } from '../services/content';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { Play, Clock, Heart, BookOpen, TrendingUp, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Estados para las diferentes secciones
  const [continueWatching, setContinueWatching] = useState<any[]>([]);
  const [recommendedVideos, setRecommendedVideos] = useState<Content[]>([]);
  const [favoriteVideos, setFavoriteVideos] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Cargar videos para continuar viendo
      const continueWatchingData = await apiService.get('/api/users/continue-watching?limit=5');
      setContinueWatching(continueWatchingData || []);

      // Cargar favoritos
      try {
        const favoritesData = await apiService.get('/api/users/favorites?limit=6');
        setFavoriteVideos(favoritesData || []);
      } catch (err) {
        console.log('No favorites found');
      }

      // Cargar contenido destacado como "recomendados"
      try {
        const featured = await contentService.getFeaturedContent();
        setRecommendedVideos(featured.slice(0, 6));
      } catch (err) {
        console.log('Could not load recommended content');
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Error al cargar el dashboard');
    } finally {
      setLoading(false);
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

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `Hace ${diffMins} minutos`;
    if (diffHours < 24) return `Hace ${diffHours} horas`;
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;
    return date.toLocaleDateString();
  };

  const VideoCard = ({ video, showProgress = false }: { video: any; showProgress?: boolean }) => (
    <div
      className="group cursor-pointer rounded-lg overflow-hidden bg-card border border-border hover:border-primary/50 transition-all duration-300"
      onClick={() => navigate(`/video/${video.id}`)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        <img
          src={video.thumbnail_url || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop'}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Play className="w-6 h-6 text-white ml-1" fill="white" />
          </div>
        </div>

        {/* Progress bar si showProgress */}
        {showProgress && video.progress_percentage > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${video.progress_percentage}%` }}
            />
          </div>
        )}

        {/* Duration badge */}
        {video.duration && (
          <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/80 text-white text-xs font-medium">
            {formatDuration(video.duration)}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-semibold text-foreground mb-1 line-clamp-2 group-hover:text-primary transition-colors">
          {video.title}
        </h3>
        <div className="flex items-center space-x-3 text-sm text-muted-foreground">
          {video.category_name && (
            <span className="flex items-center space-x-1">
              <BookOpen className="w-3 h-3" />
              <span>{video.category_name}</span>
            </span>
          )}
          {video.last_watched && (
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{formatTimeAgo(video.last_watched)}</span>
            </span>
          )}
        </div>
        {showProgress && video.progress_percentage > 0 && (
          <div className="mt-2 text-xs text-primary font-medium">
            {Math.round(video.progress_percentage)}% completado
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <div className="flex min-h-screen">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Cargando dashboard...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex min-h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-8">
          <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
            {/* Welcome Section */}
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                ¡Bienvenido de vuelta, {user?.full_name || user?.username}!
              </h1>
              <p className="text-muted-foreground">
                Continúa tu entrenamiento donde lo dejaste.
              </p>
            </div>

            {/* Continuar Viendo */}
            {continueWatching.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-semibold text-foreground flex items-center space-x-2">
                    <Play className="w-6 h-6 text-primary" />
                    <span>Continuar viendo</span>
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {continueWatching.map((video) => (
                    <VideoCard key={video.id} video={video} showProgress={true} />
                  ))}
                </div>
              </section>
            )}

            {/* Empty state para continuar viendo */}
            {continueWatching.length === 0 && (
              <section className="glass-card p-8 text-center">
                <Play className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Aún no has comenzado ningún video
                </h3>
                <p className="text-muted-foreground mb-4">
                  Explora nuestro contenido y comienza tu entrenamiento
                </p>
                <button
                  onClick={() => navigate('/content')}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Explorar contenido
                </button>
              </section>
            )}

            {/* Favoritos */}
            {favoriteVideos.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-semibold text-foreground flex items-center space-x-2">
                    <Heart className="w-6 h-6 text-red-500" />
                    <span>Tus favoritos</span>
                  </h2>
                  <button
                    onClick={() => navigate('/content')}
                    className="text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                  >
                    Ver todos →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {favoriteVideos.slice(0, 3).map((fav: any) => (
                    <VideoCard key={fav.content_id} video={fav.content} />
                  ))}
                </div>
              </section>
            )}

            {/* Recomendados */}
            {recommendedVideos.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-semibold text-foreground flex items-center space-x-2">
                    <TrendingUp className="w-6 h-6 text-accent" />
                    <span>Recomendado para ti</span>
                  </h2>
                  <button
                    onClick={() => navigate('/content')}
                    className="text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                  >
                    Ver todos →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {recommendedVideos.slice(0, 3).map((video) => (
                    <VideoCard key={video.id} video={video} />
                  ))}
                </div>
              </section>
            )}

            {/* User Info Card (mantener al final) */}
            {user?.is_admin && (
              <div className="glass-card p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Información de Usuario</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Nombre de Usuario</p>
                    <p className="text-foreground font-medium">{user?.username}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Email</p>
                    <p className="text-foreground font-medium">{user?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Rol</p>
                    <p className="text-foreground font-medium">
                      {user?.is_admin ? 'Administrador' : 'Usuario'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
