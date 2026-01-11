import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { Cast } from 'lucide-react';
import logger from '../utils/logger';
import '../styles/video-player.css';

// Extender el tipo Window para incluir cast
declare global {
  interface Window {
    chrome?: {
      cast?: any;
    };
    __onGCastApiAvailable?: (isAvailable: boolean) => void;
  }
}

interface VideoPlayerProps {
  videoId: string;
  title: string;
  videoUrl?: string; // URL del video (S3/CloudFront)
  initialPosition?: number; // Posición inicial en segundos para resume
  onProgress?: (progress: number, currentTime: number) => void; // Ahora incluye currentTime
  onComplete?: () => void;
  className?: string;
  showCastButton?: boolean; // Mostrar botón de Cast (default: true)
}

export interface VideoPlayerRef {
  restart: () => void;
  seekTo: (seconds: number) => void;
}

const VideoPlayer = forwardRef<VideoPlayerRef, VideoPlayerProps>(({
  videoId,
  title,
  videoUrl,
  initialPosition = 0,
  onProgress,
  onComplete,
  className = "",
  showCastButton = true
}, ref) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'horizontal' | 'vertical' | 'square'>('horizontal');
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Estados para Cast
  const [castAvailable, setCastAvailable] = useState(false);
  const [casting, setCasting] = useState(false);
  const [showControls, setShowControls] = useState(false);

  // Determinar si es un video de S3/CloudFront o embed externo
  // Si tenemos videoUrl, usamos reproductor HTML5; si no, usamos embed externo
  const isS3Video = videoUrl && videoUrl.trim() !== '';
  
  // Debug logs (solo desarrollo)
  logger.debug('VideoPlayer Debug:', {
    videoId,
    videoUrl,
    isS3Video,
    willUseHTML5: isS3Video,
    willUseExternalEmbed: !isS3Video
  });

  useEffect(() => {
    // Reset error state when videoId or videoUrl changes
    setHasError(false);
    setErrorMessage('');
    setIsLoading(true);
  }, [videoId, videoUrl]);

  // Inicializar Google Cast API
  useEffect(() => {
    if (!showCastButton || !isS3Video) return;

    logger.log('🎬 VideoPlayer: Inicializando Cast API...');

    window.__onGCastApiAvailable = (isAvailable) => {
      logger.log('🎬 Cast API available:', isAvailable);
      if (isAvailable) {
        initializeCast();
      }
    };

    // Verificar si ya está disponible
    if (window.chrome?.cast) {
      logger.log('🎬 Cast SDK already loaded');
      initializeCast();
    }

    return () => {
      window.__onGCastApiAvailable = undefined;
    };
  }, [showCastButton, isS3Video]);

  const initializeCast = () => {
    const cast = window.chrome?.cast;
    if (!cast) return;

    try {
      const applicationID = cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID;
      const sessionRequest = new cast.SessionRequest(applicationID);
      const apiConfig = new cast.ApiConfig(
        sessionRequest,
        sessionListener,
        receiverListener
      );

      cast.initialize(apiConfig, onInitSuccess, onInitError);
    } catch (error) {
      logger.error('❌ Error initializing cast:', error);
    }
  };

  const onInitSuccess = () => {
    logger.log('✅ Cast API initialized');
    setCastAvailable(true);
  };

  const onInitError = (error: any) => {
    logger.error('❌ Cast API init error:', error);
  };

  const sessionListener = (session: any) => {
    logger.log('Cast session established:', session);
    setCasting(true);
  };

  const receiverListener = (availability: string) => {
    logger.log('Cast receiver availability:', availability);
    setCastAvailable(availability === 'available');
  };

  const handleCast = () => {
    const cast = window.chrome?.cast;
    if (!cast) {
      logger.error('Cast API not available');
      return;
    }

    if (casting) {
      // Stop casting
      const currentSession = cast.framework?.CastContext?.getInstance()?.getCurrentSession();
      if (currentSession) {
        currentSession.endSession(true);
        setCasting(false);
      }
    } else {
      // Start casting
      cast.framework?.CastContext?.getInstance()?.requestSession().then(
        () => {
          logger.log('Cast session started');
          loadMediaToCast();
        },
        (error: any) => {
          logger.error('Error starting cast session:', error);
        }
      );
    }
  };

  const loadMediaToCast = () => {
    const cast = window.chrome?.cast;
    if (!cast || !videoUrl) return;

    const castSession = cast.framework?.CastContext?.getInstance()?.getCurrentSession();
    if (!castSession) return;

    const mediaInfo = new cast.media.MediaInfo(videoUrl, 'video/mp4');
    mediaInfo.metadata = new cast.media.GenericMediaMetadata();
    mediaInfo.metadata.title = title;

    const request = new cast.media.LoadRequest(mediaInfo);

    castSession.loadMedia(request).then(
      () => {
        logger.log('✅ Media loaded on Chromecast');
        setCasting(true);
      },
      (error: any) => {
        logger.error('❌ Error loading media:', error);
      }
    );
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
    
    // Check if iframe loaded successfully
    setTimeout(() => {
      if (iframeRef.current) {
        try {
          // Try to access iframe content to check for errors
          const iframe = iframeRef.current;
          if (iframe.contentDocument || iframe.contentWindow) {
            // Iframe loaded successfully
            setHasError(false);
          }
        } catch (e) {
          // Cross-origin error is expected, but means iframe loaded
          setHasError(false);
        }
      }
    }, 2000);
  };

  const handleIframeError = () => {
    setHasError(true);
    setErrorMessage('No se puede reproducir este video. Puede estar restringido o ser contenido privado.');
    setIsLoading(false);
  };

  const handleVideoLoad = () => {
    logger.log('Video loaded successfully:', videoUrl);
    setIsLoading(false);
    setHasError(false);

    // Detectar aspect ratio del video
    if (videoRef.current) {
      const video = videoRef.current;
      const videoWidth = video.videoWidth;
      const videoHeight = video.videoHeight;

      logger.debug('Video dimensions:', { videoWidth, videoHeight });

      if (videoWidth > videoHeight) {
        setAspectRatio('horizontal');
      } else if (videoHeight > videoWidth) {
        setAspectRatio('vertical');
      } else {
        setAspectRatio('square');
      }

      // Setear posición inicial para resume
      if (initialPosition > 0 && video.duration > 0) {
        video.currentTime = initialPosition;
        logger.log(`Resume from position: ${initialPosition}s`);
      }
    }
  };

  const handleVideoError = (e: any) => {
    logger.error('Video error:', e);
    logger.error('Video URL:', videoUrl);
    setHasError(true);
    setErrorMessage('No se puede reproducir este video. Verifica que el archivo exists y es accesible.');
    setIsLoading(false);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && onProgress) {
      const currentTime = videoRef.current.currentTime;
      const duration = videoRef.current.duration;
      const progress = (currentTime / duration) * 100;
      onProgress(progress, currentTime);
    }
  };

  const handleVideoEnded = () => {
    if (onComplete) {
      onComplete();
    }
  };

  // Exponer métodos al componente padre
  useImperativeHandle(ref, () => ({
    restart: () => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play();
        logger.log('🔄 Video restarted from 0');
      }
    },
    seekTo: (seconds: number) => {
      if (videoRef.current) {
        videoRef.current.currentTime = seconds;
        logger.log(`⏩ Video seeked to ${seconds}s`);
      }
    }
  }));

  // Determinar las clases CSS basadas en el aspect ratio
  const getContainerClasses = () => {
    const baseClasses = `video-player-container ${className}`;

    if (aspectRatio === 'vertical') {
      return `${baseClasses} aspect-[9/16] max-w-md mx-auto`;
    } else if (aspectRatio === 'square') {
      return `${baseClasses} aspect-square max-w-lg mx-auto`;
    } else {
      return `${baseClasses} aspect-video`;
    }
  };

  return (
    <div className={getContainerClasses()}>
      {isLoading && (
        <div className="video-loading">
          <div className="flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-center text-white">Cargando video...</p>
          </div>
        </div>
      )}
      
      {hasError && (
        <div className="video-error bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-center">
          <div className="text-destructive mb-4">
            <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-destructive mb-2">Video No Disponible</h3>
          <p className="text-muted-foreground mb-4">{errorMessage}</p>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Este video puede ser contenido privado o tener restricciones de reproducción.
            </p>
            {!isS3Video && videoId && (
              <a 
                href={`https://www.youtube.com/watch?v=${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Ver en plataforma externa
              </a>
            )}
          </div>
        </div>
      )}
      
      {!hasError && (
        <div className="relative w-full h-full">
          {isS3Video ? (
            // Video HTML5 para S3/CloudFront
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              controls
              preload="metadata"
              src={videoUrl}
              onLoadedData={handleVideoLoad}
              onError={handleVideoError}
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleVideoEnded}
              // Soporte para AirPlay (iOS/macOS Safari)
              x-webkit-airplay="allow"
              // Permitir reproducción en modo Picture-in-Picture
              disablePictureInPicture={false}
              // Habilitar controles remotos (AirPlay, Chromecast)
              controlsList="nodownload"
            >
              Tu navegador no soporta la reproducción de video.
              <p>URL del video: {videoUrl}</p>
            </video>
          ) : (
            // Iframe para plataforma externa
            <iframe
              ref={iframeRef}
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${videoId}`}
              title={title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onLoad={handleIframeLoad}
              onError={handleIframeError}
            />
          )}

          {/* Botón de Cast - Solo para videos S3, estilo YouTube */}
          {isS3Video && showCastButton && castAvailable && (
            <div
              className="absolute top-3 right-3 z-10"
              onMouseEnter={() => setShowControls(true)}
              onMouseLeave={() => setShowControls(false)}
            >
              <button
                onClick={handleCast}
                className={`
                  flex items-center justify-center
                  w-10 h-10 sm:w-12 sm:h-12
                  rounded-full
                  transition-all duration-200
                  ${casting
                    ? 'bg-primary text-white shadow-lg shadow-primary/50'
                    : 'bg-black/60 hover:bg-black/80 text-white'
                  }
                  backdrop-blur-sm
                  hover:scale-110
                `}
                title={casting ? 'Transmitiendo a Chromecast' : 'Transmitir a Chromecast'}
                aria-label={casting ? 'Detener transmisión' : 'Iniciar transmisión'}
              >
                <Cast
                  className={`w-5 h-5 sm:w-6 sm:h-6 ${casting ? 'animate-pulse' : ''}`}
                />
              </button>

              {/* Tooltip */}
              {showControls && (
                <div className="absolute top-full right-0 mt-2 px-3 py-1.5 bg-black/90 text-white text-xs rounded whitespace-nowrap backdrop-blur-sm">
                  {casting ? 'Transmitiendo...' : 'Transmitir'}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

VideoPlayer.displayName = 'VideoPlayer';

export default VideoPlayer; 