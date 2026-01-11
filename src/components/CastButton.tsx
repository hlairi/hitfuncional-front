import React, { useEffect, useState } from 'react';
import { Cast, Tv } from 'lucide-react';
import { Button } from './ui/button';

interface CastButtonProps {
  videoUrl: string;
  videoTitle: string;
  className?: string;
}

// Extender el tipo Window para incluir cast
declare global {
  interface Window {
    chrome?: {
      cast?: any;
    };
    __onGCastApiAvailable?: (isAvailable: boolean) => void;
  }
}

const CastButton: React.FC<CastButtonProps> = ({ videoUrl, videoTitle, className = '' }) => {
  const [castAvailable, setCastAvailable] = useState(false);
  const [casting, setCasting] = useState(false);
  const [airplayAvailable, setAirplayAvailable] = useState(false);

  useEffect(() => {
    console.log('🎬 CastButton: Initializing...');

    // Inicializar Google Cast
    window.__onGCastApiAvailable = (isAvailable) => {
      console.log('🎬 Cast API available:', isAvailable);
      if (isAvailable) {
        initializeCast();
      }
    };

    // Verificar si ya está disponible
    if (window.chrome?.cast) {
      console.log('🎬 Cast SDK already loaded, initializing...');
      initializeCast();
    }

    // Verificar si AirPlay está disponible (Safari en iOS/macOS)
    const isWebKitAvailable = 'WebKitPlaybackTargetAvailabilityEvent' in window;
    console.log('🎬 AirPlay available:', isWebKitAvailable);
    setAirplayAvailable(isWebKitAvailable);

    return () => {
      window.__onGCastApiAvailable = undefined;
    };
  }, []);

  const initializeCast = () => {
    const cast = window.chrome?.cast;
    if (!cast) return;

    const applicationID = cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID;

    const sessionRequest = new cast.SessionRequest(applicationID);
    const apiConfig = new cast.ApiConfig(
      sessionRequest,
      sessionListener,
      receiverListener
    );

    cast.initialize(apiConfig, onInitSuccess, onInitError);
  };

  const onInitSuccess = () => {
    console.log('✅ Cast API initialized');
    setCastAvailable(true);
  };

  const onInitError = (error: any) => {
    console.error('❌ Cast API init error:', error);
  };

  const sessionListener = (session: any) => {
    console.log('Cast session established:', session);
    setCasting(true);
  };

  const receiverListener = (availability: string) => {
    console.log('Cast receiver availability:', availability);
    setCastAvailable(availability === 'available');
  };

  const handleCast = () => {
    const cast = window.chrome?.cast;
    if (!cast) {
      console.error('Cast API not available');
      return;
    }

    if (casting) {
      // Stop casting
      const currentSession = cast.framework.CastContext.getInstance().getCurrentSession();
      if (currentSession) {
        currentSession.endSession(true);
        setCasting(false);
      }
    } else {
      // Start casting
      cast.framework.CastContext.getInstance().requestSession().then(
        () => {
          console.log('Cast session started');
          loadMedia();
        },
        (error: any) => {
          console.error('Error starting cast session:', error);
        }
      );
    }
  };

  const loadMedia = () => {
    const cast = window.chrome?.cast;
    if (!cast) return;

    const castSession = cast.framework.CastContext.getInstance().getCurrentSession();
    if (!castSession) return;

    const mediaInfo = new cast.media.MediaInfo(videoUrl, 'video/mp4');
    mediaInfo.metadata = new cast.media.GenericMediaMetadata();
    mediaInfo.metadata.title = videoTitle;

    const request = new cast.media.LoadRequest(mediaInfo);

    castSession.loadMedia(request).then(
      () => {
        console.log('✅ Media loaded on Chromecast');
        setCasting(true);
      },
      (error: any) => {
        console.error('❌ Error loading media:', error);
      }
    );
  };

  // Si no hay soporte para Cast ni AirPlay, no mostrar nada
  console.log('🎬 CastButton render - castAvailable:', castAvailable, 'airplayAvailable:', airplayAvailable);

  if (!castAvailable && !airplayAvailable) {
    console.log('🎬 CastButton: Not showing (no cast or airplay available)');
    // Mostrar el botón de todos modos pero deshabilitado para debugging
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <Button
          variant="ghost"
          size="sm"
          disabled
          className="flex items-center space-x-1 text-muted-foreground opacity-50"
          title="Cast no disponible en este dispositivo"
        >
          <Cast className="w-4 h-4" />
          <span className="hidden sm:inline">Cast</span>
        </Button>
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {castAvailable && (
        <Button
          onClick={handleCast}
          variant="ghost"
          size="sm"
          className={`flex items-center space-x-1 ${
            casting ? 'text-primary' : 'text-muted-foreground'
          }`}
          title="Transmitir a Chromecast"
        >
          <Cast className={`w-4 h-4 ${casting ? 'animate-pulse' : ''}`} />
          <span className="hidden sm:inline">
            {casting ? 'Transmitiendo' : 'Transmitir'}
          </span>
        </Button>
      )}

      {airplayAvailable && (
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center space-x-1 text-muted-foreground"
          title="Usar AirPlay (disponible en Safari)"
        >
          <Tv className="w-4 h-4" />
          <span className="hidden sm:inline">AirPlay</span>
        </Button>
      )}
    </div>
  );
};

export default CastButton;
