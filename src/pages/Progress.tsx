import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Calendar, TrendingUp, Weight, Activity, Target, BarChart3, Clock } from "lucide-react";
import { useAuth } from '../hooks/useAuth';
import { apiService } from "@/services/api";
import { API_ENDPOINTS } from "@/config/api";
import { toast } from "sonner";
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import '../styles/progress.css';

interface ProgressEntry {
  id: number;
  current_weight?: number;
  weight_date?: string;
  training_comments?: string;
  classes_this_week: number;
  classes_comments?: string;
  challenges?: string;
  overall_progress?: string;
  energy_level?: number;
  motivation_level?: number;
  entry_date: string;
}

interface WeightHistory {
  id: number;
  weight: number;
  measurement_date: string;
  notes?: string;
}

interface TrainingSession {
  id: number;
  session_type?: string;
  duration_minutes?: number;
  intensity_level?: number;
  comments?: string;
  felt_good?: boolean;
  challenges?: string;
  session_date: string;
}

interface ProgressSummary {
  total_entries: number;
  latest_weight?: number;
  weight_change?: number;
  total_classes: number;
  average_energy?: number;
  average_motivation?: number;
  last_entry_date?: string;
}

export default function Progress() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [progressEntries, setProgressEntries] = useState<ProgressEntry[]>([]);
  const [weightHistory, setWeightHistory] = useState<WeightHistory[]>([]);
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>([]);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    current_weight: '',
    training_comments: '',
    classes_this_week: '0',
    classes_comments: '',
    challenges: '',
    overall_progress: '',
    energy_level: '',
    motivation_level: ''
  });

  const [weightForm, setWeightForm] = useState({
    weight: '',
    notes: ''
  });

  const [sessionForm, setSessionForm] = useState({
    session_type: '',
    duration_minutes: '',
    intensity_level: '',
    comments: '',
    felt_good: true,
    challenges: ''
  });

  useEffect(() => {
    loadProgressData();
  }, []);

  const loadProgressData = async () => {
    setLoading(true);
    try {
      // Cargar datos secuencialmente para reducir la carga
      const entries = await apiService.get(API_ENDPOINTS.PROGRESS);
      setProgressEntries(entries);
      
      const weight = await apiService.get(API_ENDPOINTS.WEIGHT);
      setWeightHistory(weight);
      
      const sessions = await apiService.get(API_ENDPOINTS.TRAINING_SESSIONS);
      setTrainingSessions(sessions);
      
      const summaryData = await apiService.get(API_ENDPOINTS.PROGRESS_SUMMARY);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error loading progress data:', error);
      toast.error('Error cargando datos de progreso');
    } finally {
      setLoading(false);
    }
  };

  const handleProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        current_weight: formData.current_weight ? parseFloat(formData.current_weight) : undefined,
        training_comments: formData.training_comments || undefined,
        classes_this_week: parseInt(formData.classes_this_week),
        classes_comments: formData.classes_comments || undefined,
        challenges: formData.challenges || undefined,
        overall_progress: formData.overall_progress || undefined,
        energy_level: formData.energy_level ? parseInt(formData.energy_level) : undefined,
        motivation_level: formData.motivation_level ? parseInt(formData.motivation_level) : undefined
      };

      await apiService.post(API_ENDPOINTS.PROGRESS, data);
      toast.success('Entrada de progreso guardada exitosamente');
      
      // Reset form
      setFormData({
        current_weight: '',
        training_comments: '',
        classes_this_week: '0',
        classes_comments: '',
        challenges: '',
        overall_progress: '',
        energy_level: '',
        motivation_level: ''
      });

      // Reload data
      loadProgressData();
    } catch (error) {
      console.error('Error saving progress:', error);
      toast.error('Error guardando entrada de progreso');
    } finally {
      setLoading(false);
    }
  };

  const handleWeightSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        weight: parseFloat(weightForm.weight),
        notes: weightForm.notes || undefined
      };

      await apiService.post(API_ENDPOINTS.WEIGHT, data);
      toast.success('Peso registrado exitosamente');
      
      // Reset form
      setWeightForm({ weight: '', notes: '' });
      
      // Reload data
      loadProgressData();
    } catch (error) {
      console.error('Error saving weight:', error);
      toast.error('Error registrando peso');
    } finally {
      setLoading(false);
    }
  };

  const handleSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        session_type: sessionForm.session_type || undefined,
        duration_minutes: sessionForm.duration_minutes ? parseInt(sessionForm.duration_minutes) : undefined,
        intensity_level: sessionForm.intensity_level ? parseInt(sessionForm.intensity_level) : undefined,
        comments: sessionForm.comments || undefined,
        felt_good: sessionForm.felt_good,
        challenges: sessionForm.challenges || undefined
      };

      await apiService.post(API_ENDPOINTS.TRAINING_SESSIONS.replace('s', ''), data);
      toast.success('Sesión de entrenamiento registrada exitosamente');
      
      // Reset form
      setSessionForm({
        session_type: '',
        duration_minutes: '',
        intensity_level: '',
        comments: '',
        felt_good: true,
        challenges: ''
      });
      
      // Reload data
      loadProgressData();
    } catch (error) {
      console.error('Error saving session:', error);
      toast.error('Error registrando sesión de entrenamiento');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && !summary && progressEntries.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        
        <div className="flex min-h-screen">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          
          <main className="flex-1 p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>Cargando datos de progreso...</p>
                </div>
              </div>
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
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold mb-2">Mi Progreso</h1>
                  <p className="text-muted-foreground">
                    Registra tu progreso de entrenamiento, peso y sesiones
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-muted-foreground">Progreso activo</span>
                </div>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Resumen
                </TabsTrigger>
                <TabsTrigger value="progress" className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Progreso
                </TabsTrigger>
                <TabsTrigger value="weight" className="flex items-center gap-2">
                  <Weight className="h-4 w-4" />
                  Peso
                </TabsTrigger>
                <TabsTrigger value="sessions" className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Sesiones
                </TabsTrigger>
              </TabsList>

              {/* Resumen */}
              <TabsContent value="overview" className="space-y-6">
                {summary && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Peso Actual</CardTitle>
                        <Weight className="h-4 w-4 text-green-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {summary.latest_weight ? `${summary.latest_weight} kg` : 'No registrado'}
                        </div>
                        {summary.weight_change && (
                          <p className={`text-xs ${summary.weight_change > 0 ? 'text-red-500' : 'text-green-500'}`}>
                            {summary.weight_change > 0 ? '+' : ''}{summary.weight_change.toFixed(1)} kg desde el inicio
                          </p>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Clases</CardTitle>
                        <Calendar className="h-4 w-4 text-blue-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{summary.total_classes}</div>
                        <p className="text-xs text-muted-foreground">
                          Clases completadas
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Energía Promedio</CardTitle>
                        <Activity className="h-4 w-4 text-orange-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {summary.average_energy ? `${summary.average_energy.toFixed(1)}/10` : 'N/A'}
                        </div>
                        {summary.average_energy && (
                          <ProgressBar value={summary.average_energy * 10} className="mt-2" />
                        )}
                      </CardContent>
                    </Card>

                    <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Motivación Promedio</CardTitle>
                        <TrendingUp className="h-4 w-4 text-purple-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {summary.average_motivation ? `${summary.average_motivation.toFixed(1)}/10` : 'N/A'}
                        </div>
                        {summary.average_motivation && (
                          <ProgressBar value={summary.average_motivation * 10} className="mt-2" />
                        )}
                      </CardContent>
                    </Card>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="progress-card hover:shadow-lg transition-shadow h-full">
                    <CardHeader className="border-b border-border">
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center space-x-2">
                          <TrendingUp className="h-5 w-5 text-blue-500" />
                          <span>Últimas Entradas de Progreso</span>
                        </CardTitle>
                        <Badge variant="outline">{progressEntries.length}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="card-content pt-6">
                      {progressEntries.length > 0 ? (
                        <div className="space-y-4">
                          {progressEntries.slice(0, 5).map((entry) => (
                            <div key={entry.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                              <div className="flex justify-between items-start mb-2">
                                <span className="text-sm text-muted-foreground">
                                  {formatDate(entry.entry_date)}
                                </span>
                                {entry.current_weight && (
                                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                                    {entry.current_weight} kg
                                  </Badge>
                                )}
                              </div>
                              {entry.training_comments && (
                                <p className="text-sm mb-2 text-foreground">{entry.training_comments}</p>
                              )}
                              <div className="flex gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center space-x-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>Clases: {entry.classes_this_week}</span>
                                </span>
                                {entry.energy_level && (
                                  <span className="flex items-center space-x-1">
                                    <Activity className="h-3 w-3" />
                                    <span>Energía: {entry.energy_level}/10</span>
                                  </span>
                                )}
                                {entry.motivation_level && (
                                  <span className="flex items-center space-x-1">
                                    <Target className="h-3 w-3" />
                                    <span>Motivación: {entry.motivation_level}/10</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="empty-state">
                          <TrendingUp className="h-16 w-16 text-muted-foreground mb-4 opacity-30" />
                          <p className="text-muted-foreground font-medium mb-2">No hay entradas de progreso registradas</p>
                          <p className="text-sm text-muted-foreground text-center">Comienza registrando tu primer progreso en la pestaña "Progreso"</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="progress-card hover:shadow-lg transition-shadow h-full">
                    <CardHeader className="border-b border-border">
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center space-x-2">
                          <BarChart3 className="h-5 w-5 text-purple-500" />
                          <span>Sesiones Recientes</span>
                        </CardTitle>
                        <Badge variant="outline">{trainingSessions.length}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="card-content pt-6">
                      {trainingSessions.length > 0 ? (
                        <div className="space-y-4">
                          {trainingSessions.slice(0, 5).map((session) => (
                            <div key={session.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                              <div className="flex justify-between items-start mb-2">
                                <span className="text-sm text-muted-foreground">
                                  {formatDate(session.session_date)}
                                </span>
                                <Badge variant={session.felt_good ? "default" : "destructive"}>
                                  {session.felt_good ? "Bien" : "Regular"}
                                </Badge>
                              </div>
                              {session.session_type && (
                                <div className="font-medium mb-2 text-foreground">{session.session_type}</div>
                              )}
                              <div className="flex gap-4 text-sm text-muted-foreground mb-2">
                                {session.duration_minutes && (
                                  <span className="flex items-center space-x-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{session.duration_minutes} min</span>
                                  </span>
                                )}
                                {session.intensity_level && (
                                  <span className="flex items-center space-x-1">
                                    <Activity className="h-3 w-3" />
                                    <span>Intensidad: {session.intensity_level}/10</span>
                                  </span>
                                )}
                              </div>
                              {session.comments && (
                                <p className="text-sm text-foreground">{session.comments}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="empty-state">
                          <BarChart3 className="h-16 w-16 text-muted-foreground mb-4 opacity-30" />
                          <p className="text-muted-foreground font-medium mb-2">No hay sesiones registradas</p>
                          <p className="text-sm text-muted-foreground text-center">Comienza registrando tu primera sesión en la pestaña "Sesiones"</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Progreso */}
              <TabsContent value="progress" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Registrar Progreso Semanal</CardTitle>
                    <CardDescription>
                      Completa tu entrada de progreso semanal
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleProgressSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="current_weight">Peso Actual (kg)</Label>
                          <Input
                            id="current_weight"
                            type="number"
                            step="0.1"
                            placeholder="75.5"
                            value={formData.current_weight}
                            onChange={(e) => setFormData({...formData, current_weight: e.target.value})}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="classes_this_week">Clases esta semana</Label>
                          <Input
                            id="classes_this_week"
                            type="number"
                            min="0"
                            value={formData.classes_this_week}
                            onChange={(e) => setFormData({...formData, classes_this_week: e.target.value})}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="energy_level">Nivel de Energía (1-10)</Label>
                          <Select value={formData.energy_level} onValueChange={(value) => setFormData({...formData, energy_level: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona nivel" />
                            </SelectTrigger>
                            <SelectContent>
                              {[1,2,3,4,5,6,7,8,9,10].map(num => (
                                <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="motivation_level">Nivel de Motivación (1-10)</Label>
                          <Select value={formData.motivation_level} onValueChange={(value) => setFormData({...formData, motivation_level: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona nivel" />
                            </SelectTrigger>
                            <SelectContent>
                              {[1,2,3,4,5,6,7,8,9,10].map(num => (
                                <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="training_comments">Comentarios del Entrenamiento</Label>
                        <Textarea
                          id="training_comments"
                          placeholder="¿Cómo te fue con el entrenamiento esta semana?"
                          value={formData.training_comments}
                          onChange={(e) => setFormData({...formData, training_comments: e.target.value})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="classes_comments">Comentarios sobre las Clases</Label>
                        <Textarea
                          id="classes_comments"
                          placeholder="¿Qué clases tomaste? ¿Cómo te fueron?"
                          value={formData.classes_comments}
                          onChange={(e) => setFormData({...formData, classes_comments: e.target.value})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="challenges">Desafíos u Obstáculos</Label>
                        <Textarea
                          id="challenges"
                          placeholder="¿Qué desafíos enfrentaste esta semana?"
                          value={formData.challenges}
                          onChange={(e) => setFormData({...formData, challenges: e.target.value})}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="overall_progress">Progreso General</Label>
                        <Textarea
                          id="overall_progress"
                          placeholder="¿Cómo te sientes con tu progreso general?"
                          value={formData.overall_progress}
                          onChange={(e) => setFormData({...formData, overall_progress: e.target.value})}
                        />
                      </div>

                      <Button type="submit" disabled={loading} className="w-full">
                        {loading ? 'Guardando...' : 'Guardar Progreso'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Peso */}
              <TabsContent value="weight" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Registrar Peso</CardTitle>
                      <CardDescription>
                        Agrega una nueva medición de peso
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleWeightSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="weight">Peso (kg)</Label>
                          <Input
                            id="weight"
                            type="number"
                            step="0.1"
                            required
                            placeholder="75.5"
                            value={weightForm.weight}
                            onChange={(e) => setWeightForm({...weightForm, weight: e.target.value})}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="weight_notes">Notas (opcional)</Label>
                          <Textarea
                            id="weight_notes"
                            placeholder="Alguna nota sobre esta medición..."
                            value={weightForm.notes}
                            onChange={(e) => setWeightForm({...weightForm, notes: e.target.value})}
                          />
                        </div>

                        <Button type="submit" disabled={loading} className="w-full">
                          {loading ? 'Guardando...' : 'Registrar Peso'}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Historial de Peso</CardTitle>
                      <CardDescription>
                        Últimas mediciones de peso
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {weightHistory.length > 0 ? (
                        <div className="space-y-4">
                          {weightHistory.map((entry) => (
                            <div key={entry.id} className="flex justify-between items-center p-3 border rounded-lg">
                              <div>
                                <div className="font-medium">{entry.weight} kg</div>
                                <div className="text-sm text-muted-foreground">
                                  {formatDate(entry.measurement_date)}
                                </div>
                                {entry.notes && (
                                  <div className="text-sm text-muted-foreground mt-1">
                                    {entry.notes}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-center py-8">
                          No hay mediciones de peso registradas
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Sesiones */}
              <TabsContent value="sessions" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Registrar Sesión de Entrenamiento</CardTitle>
                      <CardDescription>
                        Agrega una nueva sesión de entrenamiento
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSessionSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="session_type">Tipo de Entrenamiento</Label>
                          <Input
                            id="session_type"
                            placeholder="HIIT, Fuerza, Cardio, etc."
                            value={sessionForm.session_type}
                            onChange={(e) => setSessionForm({...sessionForm, session_type: e.target.value})}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="duration_minutes">Duración (minutos)</Label>
                            <Input
                              id="duration_minutes"
                              type="number"
                              min="1"
                              placeholder="45"
                              value={sessionForm.duration_minutes}
                              onChange={(e) => setSessionForm({...sessionForm, duration_minutes: e.target.value})}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="intensity_level">Intensidad (1-10)</Label>
                            <Select value={sessionForm.intensity_level} onValueChange={(value) => setSessionForm({...sessionForm, intensity_level: value})}>
                              <SelectTrigger>
                                <SelectValue placeholder="Nivel" />
                              </SelectTrigger>
                              <SelectContent>
                                {[1,2,3,4,5,6,7,8,9,10].map(num => (
                                  <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="session_comments">Comentarios</Label>
                          <Textarea
                            id="session_comments"
                            placeholder="¿Cómo te fue en esta sesión?"
                            value={sessionForm.comments}
                            onChange={(e) => setSessionForm({...sessionForm, comments: e.target.value})}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="session_challenges">Desafíos</Label>
                          <Textarea
                            id="session_challenges"
                            placeholder="¿Qué desafíos enfrentaste?"
                            value={sessionForm.challenges}
                            onChange={(e) => setSessionForm({...sessionForm, challenges: e.target.value})}
                          />
                        </div>

                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="felt_good"
                            checked={sessionForm.felt_good}
                            onChange={(e) => setSessionForm({...sessionForm, felt_good: e.target.checked})}
                            className="rounded"
                          />
                          <Label htmlFor="felt_good">Me sentí bien durante la sesión</Label>
                        </div>

                        <Button type="submit" disabled={loading} className="w-full">
                          {loading ? 'Guardando...' : 'Registrar Sesión'}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Sesiones Recientes</CardTitle>
                      <CardDescription>
                        Últimas sesiones de entrenamiento
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {trainingSessions.length > 0 ? (
                        <div className="space-y-4">
                          {trainingSessions.map((session) => (
                            <div key={session.id} className="border rounded-lg p-4">
                              <div className="flex justify-between items-start mb-2">
                                <span className="text-sm text-muted-foreground">
                                  {formatDate(session.session_date)}
                                </span>
                                <Badge variant={session.felt_good ? "default" : "destructive"}>
                                  {session.felt_good ? "Bien" : "Regular"}
                                </Badge>
                              </div>
                              {session.session_type && (
                                <div className="font-medium mb-2">{session.session_type}</div>
                              )}
                              <div className="flex gap-4 text-sm text-muted-foreground mb-2">
                                {session.duration_minutes && (
                                  <span>{session.duration_minutes} min</span>
                                )}
                                {session.intensity_level && (
                                  <span>Intensidad: {session.intensity_level}/10</span>
                                )}
                              </div>
                              {session.comments && (
                                <p className="text-sm">{session.comments}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-center py-8">
                          No hay sesiones registradas
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}