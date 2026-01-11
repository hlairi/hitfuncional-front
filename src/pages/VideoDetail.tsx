import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { contentService, Content } from '../services/content';
import { apiService } from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import { toast } from 'sonner';
import logger from '../utils/logger';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import VideoPlayer, { VideoPlayerRef } from '../components/VideoPlayer';
import ContentCard from '../components/ContentCard';
import {
  ArrowLeft,
  Heart,
  Share2,
  Clock,
  Users,
  Star,
  BookOpen,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  SkipBack,
  SkipForward,
  Settings,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../components/ui/carousel';
import '../styles/video-player.css';

const VideoDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [video, setVideo] = useState<Content | null>(null);
  const [relatedVideos, setRelatedVideos] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [progress, setProgress] = useState(0);
  const [initialPosition, setInitialPosition] = useState(0);
  const [nextVideo, setNextVideo] = useState<Content | null>(null);
  const [showCountdown, setShowCountdown] = useState(false);
  const [countdown, setCountdown] = useState(10);

  // Refs para debouncing y control del video
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedProgressRef = useRef<number>(0);
  const currentTimeRef = useRef<number>(0);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const videoPlayerRef = useRef<VideoPlayerRef>(null);

  useEffect(() => {
    if (!id) return;

    const loadVideoData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Cargar información del video
        const videoInfo = await contentService.getContentById(parseInt(id));
        setVideo(videoInfo);

        // Cargar videos relacionados
        const related = await contentService.getRelatedContent(parseInt(id), 6);
        setRelatedVideos(related);

        // Setear siguiente video (el primero de los relacionados)
        if (related && related.length > 0) {
          setNextVideo(related[0]);
        }

        // Verificar si está en favoritos
        setIsFavorite(videoInfo.is_favorite || false);

        // Cargar progreso desde el backend
        try {
          const progressData = await apiService.get(`/api/users/progress/${id}`);
          if (progressData && progressData.progress_percentage !== undefined) {
            setProgress(progressData.progress_percentage);

            // Usar last_position_seconds si existe y es > 0
            const lastPosition = progressData.last_position_seconds || 0;
            if (lastPosition > 0) {
              setInitialPosition(lastPosition);
              logger.log(`Resume from ${lastPosition}s (${progressData.progress_percentage}%)`);
            }
          }
        } catch (progressErr) {
          // Si falla cargar el progreso, intentar desde localStorage
          logger.log('Could not load progress from server, trying localStorage');
          const savedProgress = localStorage.getItem(`video_progress_${id}`);
          if (savedProgress) {
            const progressData = JSON.parse(savedProgress);
            setProgress(progressData.percentage || 0);
          }
        }

      } catch (err) {
        logger.error('Error loading video:', err);
        setError('Error al cargar el video');
        toast.error('Error al cargar el video');
      } finally {
        setLoading(false);
      }
    };

    loadVideoData();
  }, [id]);

  // Cleanup del timer al desmontar o cambiar de video
  useEffect(() => {
    return () => {
      if (progressTimerRef.current) {
        clearTimeout(progressTimerRef.current);
      }
      if (countdownTimerRef.current) {
        clearTimeout(countdownTimerRef.current);
      }
    };
  }, [id]);

  // Countdown effect
  useEffect(() => {
    if (showCountdown && countdown > 0 && nextVideo) {
      countdownTimerRef.current = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (showCountdown && countdown === 0 && nextVideo) {
      // Auto-navegar al siguiente video
      navigate(`/video/${nextVideo.id}`);
    }

    return () => {
      if (countdownTimerRef.current) {
        clearTimeout(countdownTimerRef.current);
      }
    };
  }, [showCountdown, countdown, nextVideo, navigate]);

  const handleProgress = useCallback((progressPercent: number, currentTime: number) => {
    setProgress(progressPercent);
    currentTimeRef.current = currentTime;

    // Guardar inmediatamente en localStorage como respaldo
    localStorage.setItem(`video_progress_${id}`, JSON.stringify({
      percentage: progressPercent,
      currentTime: currentTime,
      timestamp: new Date().toISOString()
    }));

    // Solo enviar al servidor si ha cambiado significativamente (>2%)
    const progressDiff = Math.abs(progressPercent - lastSavedProgressRef.current);

    if (progressDiff < 2) {
      return;
    }

    // Si ya hay un timer pendiente, NO resetearlo
    if (progressTimerRef.current) {
      return;
    }

    // Debounce: actualizar servidor cada 10 segundos
    progressTimerRef.current = setTimeout(() => {
      lastSavedProgressRef.current = progressPercent;

      const roundedProgress = Math.round(progressPercent);
      const roundedTime = Math.round(currentTimeRef.current);

      apiService.post(`/api/users/progress/${id}?progress_percentage=${roundedProgress}&last_position_seconds=${roundedTime}`)
        .then(() => {
          logger.log(`Progress saved: ${roundedProgress}% at ${roundedTime}s`);
        })
        .catch((error) => {
          logger.error('Error saving progress:', error);
        })
        .finally(() => {
          // Limpiar el timer para permitir el siguiente
          progressTimerRef.current = null;
        });
    }, 10000); // 10 segundos de debounce
  }, [id]);

  const handleComplete = () => {
    toast.success('¡Video completado!');

    // Iniciar countdown para siguiente video
    if (nextVideo) {
      setShowCountdown(true);
      setCountdown(10);
    }
  };

  const cancelCountdown = () => {
    setShowCountdown(false);
    setCountdown(10);
    if (countdownTimerRef.current) {
      clearTimeout(countdownTimerRef.current);
    }
  };

  const toggleFavorite = async () => {
    if (!video) return;
    
    try {
      if (isFavorite) {
        await apiService.delete(`/api/favorites/${video.id}`);
        toast.success('Removido de favoritos');
      } else {
        await apiService.post('/api/favorites', { content_id: video.id });
        toast.success('Agregado a favoritos');
      }
      setIsFavorite(!isFavorite);
    } catch (err) {
      toast.error('Error al actualizar favoritos');
    }
  };

  const shareVideo = () => {
    if (navigator.share) {
      navigator.share({
        title: video?.title || 'Video de HIT Training',
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Enlace copiado al portapapeles');
    }
  };

  const handleRestart = async () => {
    if (!id) return;

    logger.log('🔄 Reiniciando video desde 0...');

    // CRÍTICO: Cancelar cualquier timer pendiente de progreso
    if (progressTimerRef.current) {
      clearTimeout(progressTimerRef.current);
      progressTimerRef.current = null;
      logger.log('⏸️ Timer de progreso cancelado');
    }

    // Resetear progreso local PRIMERO
    setProgress(0);
    setInitialPosition(0);
    lastSavedProgressRef.current = 0;
    currentTimeRef.current = 0;

    // Limpiar localStorage
    localStorage.removeItem(`video_progress_${id}`);

    // Actualizar progreso en servidor (0%) y ESPERAR
    try {
      await apiService.post(`/api/users/progress/${id}?progress_percentage=0&last_position_seconds=0`);
      logger.log('✅ Progreso reseteado en servidor y Redis');

      // Solo reiniciar el video DESPUÉS de que el servidor confirme
      if (videoPlayerRef.current) {
        videoPlayerRef.current.restart();
        logger.log('✅ Video reiniciado desde el player');
      }

      toast.success('Video reiniciado desde el principio');
    } catch (error) {
      logger.error('❌ Error resetting progress:', error);
      toast.error('Error al reiniciar el video');
    }
  };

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

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}min` : `${hours}h`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        
        <div className="flex min-h-screen">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <Loader2 className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></Loader2>
                <p>Cargando video...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        
        <div className="flex min-h-screen">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Video no encontrado</h1>
              <Button onClick={() => navigate('/content')} aria-label="Volver a la página de contenido">
                Volver al contenido
              </Button>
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 sm:pb-8">
          <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
            
            {/* Breadcrumb - Compacto en móvil */}
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/content')}
                className="flex items-center space-x-1"
                aria-label="Volver a la página de contenido"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Volver</span>
              </Button>
              <span className="hidden md:inline">/</span>
              <span className="hidden md:inline">{video.category_name}</span>
              <span className="hidden md:inline">/</span>
              <span className="hidden md:inline text-foreground">{video.title}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Video Player */}
              <div className="lg:col-span-2">
                <div className="rounded-lg overflow-hidden bg-black">
                  <VideoPlayer
                    ref={videoPlayerRef}
                    videoId={video.video_id || ''}
                    title={video.title}
                    videoUrl={video.video_url}
                    initialPosition={initialPosition}
                    onProgress={handleProgress}
                    onComplete={handleComplete}
                  />
                </div>

                {/* Video Info */}
                <div className="mt-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h1 className="text-2xl font-bold text-foreground mb-2">
                        {video.title}
                      </h1>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{formatDuration(video.duration)}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>1.2k visualizaciones</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Star className="w-4 h-4 fill-current text-yellow-400" />
                          <span>4.8</span>
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={handleRestart}
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-1 text-muted-foreground hover:text-primary"
                        title="Reiniciar desde el principio"
                        aria-label="Reiniciar video desde el principio"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span className="hidden sm:inline">Reiniciar</span>
                      </Button>

                      <Button
                        onClick={toggleFavorite}
                        variant="ghost"
                        size="sm"
                        className={`flex items-center space-x-1 ${
                          isFavorite ? 'text-red-500' : 'text-muted-foreground'
                        }`}
                        aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                      >
                        <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                        <span className="hidden sm:inline">{isFavorite ? 'Favorito' : 'Favorito'}</span>
                      </Button>

                      <Button
                        onClick={shareVideo}
                        variant="ghost"
                        size="sm"
                        className="flex items-center space-x-1"
                        aria-label="Compartir video"
                      >
                        <Share2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Compartir</span>
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      {video.difficulty_level && (
                        <Badge className={getDifficultyColor(video.difficulty_level)}>
                          {video.difficulty_level}
                        </Badge>
                      )}
                      {video.category_name && (
                        <Badge variant="outline">
                          {video.category_name}
                        </Badge>
                      )}
                    </div>

                    <p className="text-muted-foreground leading-relaxed">
                      {video.description}
                    </p>

                    {/* Progress Indicator */}
                    {progress > 0 && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progreso</span>
                          <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Sidebar - Hidden en móvil */}
              <div className="hidden lg:block space-y-6">

                {/* Related Videos */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BookOpen className="w-5 h-5" />
                      <span>Videos Relacionados</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {relatedVideos.map((relatedVideo) => (
                        <div
                          key={relatedVideo.id}
                          className="cursor-pointer hover:bg-muted/50 rounded-lg p-2 transition-colors"
                          onClick={() => navigate(`/video/${relatedVideo.id}`)}
                        >
                          <div className="flex space-x-3">
                            <div className="relative w-24 h-16 rounded overflow-hidden bg-muted flex-shrink-0">
                              <img
                                src={relatedVideo.thumbnail_url || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=96&h=64&fit=crop'}
                                alt={`Miniatura de ${relatedVideo.title}`}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                <Play className="w-4 h-4 text-white" />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm line-clamp-2 leading-tight">
                                {relatedVideo.title}
                              </h4>
                              <p className="text-xs text-muted-foreground mt-1">
                                {formatDuration(relatedVideo.duration)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Video Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle>Estadísticas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Duración</span>
                        <span className="text-sm font-medium">
                          {formatDuration(video.duration)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Categoría</span>
                        <span className="text-sm font-medium">
                          {video.category_name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Dificultad</span>
                        <span className="text-sm font-medium">
                          {video.difficulty_level}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Carousel de Videos Relacionados - Solo móvil */}
            {relatedVideos.length > 0 && (
              <div className="lg:hidden mt-8 mb-8">
                <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center space-x-2">
                  <BookOpen className="w-5 h-5" />
                  <span>Videos Relacionados</span>
                </h3>
                <Carousel
                  opts={{
                    align: "start",
                  }}
                  className="w-full"
                >
                  <CarouselContent>
                    {relatedVideos.map((relatedVideo) => (
                      <CarouselItem key={relatedVideo.id} className="basis-full sm:basis-1/2 md:basis-1/3">
                        <div
                          className="cursor-pointer"
                          onClick={() => navigate(`/video/${relatedVideo.id}`)}
                        >
                          <div className="rounded-lg overflow-hidden bg-card border border-border hover:border-primary/50 transition-colors">
                            <div className="relative aspect-video bg-muted">
                              <img
                                src={relatedVideo.thumbnail_url || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop'}
                                alt={`Miniatura de ${relatedVideo.title}`}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center">
                                  <Play className="w-6 h-6 text-white ml-1" fill="white" />
                                </div>
                              </div>
                              {relatedVideo.duration && (
                                <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/80 text-white text-xs font-medium">
                                  {formatDuration(relatedVideo.duration)}
                                </div>
                              )}
                            </div>
                            <div className="p-3">
                              <h4 className="font-semibold text-sm line-clamp-2 text-foreground mb-1">
                                {relatedVideo.title}
                              </h4>
                              {relatedVideo.category_name && (
                                <p className="text-xs text-muted-foreground">
                                  {relatedVideo.category_name}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
              </div>
            )}
          </div>

          {/* Botón Flotante: Siguiente Video */}
          {nextVideo && !showCountdown && (
            <div className="fixed bottom-6 right-6 z-50">
              <Button
                onClick={() => navigate(`/video/${nextVideo.id}`)}
                className="shadow-2xl bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-6 rounded-full flex items-center space-x-2 group"
                aria-label={`Ir al siguiente video: ${nextVideo.title}`}
              >
                <span className="font-medium">Siguiente video</span>
                <SkipForward className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          )}

          {/* Countdown Modal para Auto-Play */}
          {showCountdown && nextVideo && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-card border border-border rounded-lg shadow-2xl max-w-md w-full p-6 space-y-4">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-foreground mb-2">
                    Siguiente video en {countdown}s
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Reproduciendo automáticamente...
                  </p>
                </div>

                {/* Preview del siguiente video */}
                <div className="rounded-lg overflow-hidden bg-muted">
                  <div className="relative aspect-video">
                    <img
                      src={nextVideo.thumbnail_url || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=225&fit=crop'}
                      alt={`Miniatura de ${nextVideo.title}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center">
                        <Play className="w-8 h-8 text-white ml-1" fill="white" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-foreground mb-1">
                      {nextVideo.title}
                    </h4>
                    {nextVideo.category_name && (
                      <p className="text-sm text-muted-foreground">
                        {nextVideo.category_name}
                      </p>
                    )}
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="flex space-x-3">
                  <Button
                    onClick={() => navigate(`/video/${nextVideo.id}`)}
                    className="flex-1"
                    aria-label={`Reproducir ahora: ${nextVideo.title}`}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Reproducir ahora
                  </Button>
                  <Button
                    onClick={cancelCountdown}
                    variant="outline"
                    className="flex-1"
                    aria-label="Cancelar reproducción automática"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default VideoDetail; 