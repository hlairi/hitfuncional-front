import React, { useState, useEffect, useRef } from 'react';
import { contentService } from '../services/content';
import { toast } from 'sonner';
import { X, Save, Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface AddVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newVideo: any) => void;
}

const AddVideoModal: React.FC<AddVideoModalProps> = ({
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    video_url: '',
    video_id: '',
    duration: '',
    difficulty_level: 'beginner',
    is_featured: false,
    is_active: true,
    category_id: 1
  });
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const difficulties = [
    { value: 'beginner', label: 'Principiante' },
    { value: 'intermediate', label: 'Intermedio' },
    { value: 'advanced', label: 'Avanzado' }
  ];

  // Cargar categorías al abrir el modal
  useEffect(() => {
    if (isOpen) {
      loadCategories();
    }
  }, [isOpen]);

  const loadCategories = async () => {
    try {
      const cats = await contentService.getCategories();
      setCategories(cats);
      if (cats.length > 0 && !formData.category_id) {
        setFormData(prev => ({ ...prev, category_id: cats[0].id }));
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Error al cargar las categorías');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        toast.error('Por favor selecciona un archivo de imagen');
        return;
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('El archivo no puede ser mayor a 5MB');
        return;
      }
      
      setThumbnailFile(file);
      
      // Crear preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setThumbnailPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeThumbnail = () => {
    setThumbnailFile(null);
    setThumbnailPreview(null);
    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = '';
    }
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de archivo de video
      const allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Por favor selecciona un archivo de video válido (MP4, MOV, AVI, WebM)');
        return;
      }
      
      // Validar tamaño (máximo 5GB)
      if (file.size > 5 * 1024 * 1024 * 1024) {
        toast.error('El video no puede ser mayor a 5GB');
        return;
      }
      
      setVideoFile(file);
    }
  };

  const removeVideo = () => {
    setVideoFile(null);
    if (videoInputRef.current) {
      videoInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Validaciones
      if (!formData.title.trim()) {
        toast.error('El título es requerido');
        return;
      }
      
      // Validar que se proporcione video_url o video_file
      if (!formData.video_url.trim() && !videoFile) {
        toast.error('Debe proporcionar una URL de video o subir un archivo de video');
        return;
      }


      // Crear FormData para enviar archivos
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description || '');
      
      // Agregar video_url solo si no se sube archivo
      if (formData.video_url.trim()) {
        formDataToSend.append('video_url', formData.video_url);
      }
      
      // Agregar video_id solo si se proporciona
      if (formData.video_id.trim()) {
        formDataToSend.append('video_id', formData.video_id);
      }
      
      formDataToSend.append('category_id', formData.category_id.toString());
      formDataToSend.append('difficulty_level', formData.difficulty_level);
      formDataToSend.append('is_featured', formData.is_featured.toString());
      formDataToSend.append('is_active', formData.is_active.toString());
      formDataToSend.append('sort_order', '0');

      // Agregar archivo de video si existe
      if (videoFile) {
        formDataToSend.append('video_file', videoFile);
      }

      // Agregar archivo de thumbnail si existe
      if (thumbnailFile) {
        formDataToSend.append('thumbnail_file', thumbnailFile);
      }

      // Crear contenido inmediatamente
      const newVideo = await contentService.createContentWithFile(formDataToSend);
      
      // Cerrar modal inmediatamente y redirigir
      onSave(newVideo);
      handleClose();
      
    } catch (error) {
      console.error('Error creating video:', error);
      toast.error('Error al crear el video');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      video_url: '',
      video_id: '',
      duration: '',
      difficulty_level: 'beginner',
      is_featured: false,
      is_active: true,
      category_id: 1
    });
    setThumbnailFile(null);
    setThumbnailPreview(null);
    setVideoFile(null);
    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = '';
    }
    if (videoInputRef.current) {
      videoInputRef.current.value = '';
    }
    onClose();
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Generar ID automático basado en la URL
  const handleUrlChange = (url: string) => {
    setFormData(prev => ({
      ...prev,
      video_url: url
    }));

    // Generar ID automático si está vacío
    if (url && !formData.video_id) {
      const urlParts = url.split('/');
      const lastPart = urlParts[urlParts.length - 1];
      const videoId = lastPart.replace(/\.[^/.]+$/, ''); // Remover extensión
      setFormData(prev => ({
        ...prev,
        video_id: videoId
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background border border-border rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Agregar Nuevo Video</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Completa la información del video que quieres agregar
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            disabled={loading}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Columna Izquierda */}
            <div className="space-y-6">
              {/* Título */}
              <div>
                <Label htmlFor="title">Título del Video *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Ej: Entrenamiento HIIT Completo"
                  required
                  disabled={loading}
                />
              </div>

              {/* Video Upload */}
              <div>
                <Label htmlFor="video_file">Archivo de Video (Opcional)</Label>
                <div className="mt-2">
                  {!videoFile ? (
                    <div
                      className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors cursor-pointer"
                      onClick={() => videoInputRef.current?.click()}
                    >
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-1">
                        Haz clic para subir un video
                      </p>
                            <p className="text-xs text-muted-foreground">
                              MP4, MOV, AVI, WebM hasta 5GB
                            </p>
                    </div>
                  ) : (
                    <div className="relative p-4 border border-muted-foreground/25 rounded-lg bg-muted/10">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Upload className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium text-foreground">
                            {videoFile?.name}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={removeVideo}
                          disabled={loading}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(videoFile?.size ? videoFile.size / (1024 * 1024) : 0).toFixed(1)} MB
                      </p>
                    </div>
                  )}
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleVideoSelect}
                    className="hidden"
                    disabled={loading}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Sube un archivo de video o proporciona una URL abajo
                </p>
              </div>

              {/* URL del Video */}
              <div>
                <Label htmlFor="video_url">URL del Video (Opcional)</Label>
                <Input
                  id="video_url"
                  value={formData.video_url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://content.hitfuncional.com/video/..."
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  URL del video en S3/CloudFront (si no subes archivo)
                </p>
              </div>

              {/* ID del Video */}
              <div>
                <Label htmlFor="video_id">ID del Video (Opcional)</Label>
                <Input
                  id="video_id"
                  value={formData.video_id}
                  onChange={(e) => handleInputChange('video_id', e.target.value)}
                  placeholder="hit-1-s3"
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Identificador único del video (se genera automáticamente si subes archivo)
                </p>
              </div>

              {/* Duración */}
              <div>
                <Label htmlFor="duration">Duración (minutos) - Opcional</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  placeholder="Se detectará automáticamente"
                  min="1"
                  max="180"
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  La duración se detectará automáticamente desde el video. Solo completa este campo si quieres sobrescribirla.
                </p>
              </div>
            </div>

            {/* Columna Derecha */}
            <div className="space-y-6">
              {/* Descripción */}
              <div>
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe el contenido del video..."
                  rows={4}
                  disabled={loading}
                />
              </div>

              {/* Thumbnail Upload */}
              <div>
                <Label htmlFor="thumbnail">Portada del Video (Opcional)</Label>
                <div className="mt-2">
                  {!thumbnailPreview ? (
                    <div
                      className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors cursor-pointer"
                      onClick={() => thumbnailInputRef.current?.click()}
                    >
                      <ImageIcon className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-1">
                        Haz clic para subir una portada
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG, GIF hasta 5MB
                      </p>
                    </div>
                  ) : (
                    <div className="relative">
                      <img
                        src={thumbnailPreview}
                        alt="Preview"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={removeThumbnail}
                        disabled={loading}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  <input
                    ref={thumbnailInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={loading}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Si no subes una portada, se generará automáticamente desde el video
                </p>
              </div>

              {/* Categoría */}
              <div>
                <Label htmlFor="category">Categoría</Label>
                <Select
                  value={formData.category_id.toString()}
                  onValueChange={(value) => handleInputChange('category_id', parseInt(value))}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Dificultad */}
              <div>
                <Label htmlFor="difficulty">Dificultad</Label>
                <Select
                  value={formData.difficulty_level}
                  onValueChange={(value) => handleInputChange('difficulty_level', value)}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar dificultad" />
                  </SelectTrigger>
                  <SelectContent>
                    {difficulties.map((difficulty) => (
                      <SelectItem key={difficulty.value} value={difficulty.value}>
                        {difficulty.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Opciones */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_featured"
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => handleInputChange('is_featured', checked)}
                    disabled={loading}
                  />
                  <Label htmlFor="is_featured">Video destacado</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => handleInputChange('is_active', checked)}
                    disabled={loading}
                  />
                  <Label htmlFor="is_active">Video activo</Label>
                </div>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end space-x-2 pt-6 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="gradient-primary"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Crear Video
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
      
    </div>
  );
};

export default AddVideoModal;