import React, { useState, useEffect } from 'react';
import { Content } from '../services/content';
import { contentService } from '../services/content';
import { toast } from 'sonner';
import { X, Save, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

interface EditVideoModalProps {
  video: Content;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedVideo: Content) => void;
}

const EditVideoModal: React.FC<EditVideoModalProps> = ({
  video,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState({
    title: video.title,
    description: video.description || '',
    video_url: video.video_url || '',
    video_id: video.video_id || '',
    difficulty_level: video.difficulty_level,
    is_featured: video.is_featured,
    is_active: video.is_active
  });
  const [loading, setLoading] = useState(false);

  const difficulties = [
    { value: 'beginner', label: 'Principiante' },
    { value: 'intermediate', label: 'Intermedio' },
    { value: 'advanced', label: 'Avanzado' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updatedVideo = await contentService.updateContent(video.id, formData);
      toast.success('Video actualizado correctamente');
      onSave(updatedVideo);
      onClose();
    } catch (error) {
      console.error('Error updating video:', error);
      toast.error('Error al actualizar el video');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background border border-border rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground">Editar Video</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={loading}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Título */}
          <div>
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Título del video"
              required
              disabled={loading}
            />
          </div>

          {/* Descripción */}
          <div>
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Descripción del video"
              rows={4}
              disabled={loading}
            />
          </div>

          {/* URL del Video */}
          <div>
            <Label htmlFor="video_url">URL del Video</Label>
            <Input
              id="video_url"
              value={formData.video_url}
              onChange={(e) => handleInputChange('video_url', e.target.value)}
              placeholder="https://content.hitfuncional.com/video/..."
              required
              disabled={loading}
            />
          </div>

          {/* ID del Video */}
          <div>
            <Label htmlFor="video_id">ID del Video</Label>
            <Input
              id="video_id"
              value={formData.video_id}
              onChange={(e) => handleInputChange('video_id', e.target.value)}
              placeholder="hit-1-s3"
              required
              disabled={loading}
            />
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

          {/* Botones */}
          <div className="flex justify-end space-x-2 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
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
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Guardar Cambios
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditVideoModal;