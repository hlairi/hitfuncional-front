import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { Users, Activity, BookOpen, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const stats = [
    {
      title: 'Usuarios Activos',
      value: '1,234',
      icon: Users,
      change: '+12%',
      changeType: 'positive' as const,
    },
    {
      title: 'Sesiones Completadas',
      value: '856',
      icon: Activity,
      change: '+8%',
      changeType: 'positive' as const,
    },
    {
      title: 'Contenido Disponible',
      value: '42',
      icon: BookOpen,
      change: '+3',
      changeType: 'positive' as const,
    },
    {
      title: 'Progreso General',
      value: '78%',
      icon: TrendingUp,
      change: '+5%',
      changeType: 'positive' as const,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Welcome Section */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                ¡Bienvenido de vuelta, {user?.full_name || user?.username}!
              </h1>
              <p className="text-muted-foreground">
                Aquí tienes un resumen de tu plataforma de entrenamiento.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.title} className="glass-card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <span className={`text-sm font-medium ${
                        stat.changeType === 'positive' ? 'text-primary' : 'text-destructive'
                      }`}>
                        {stat.change}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-1">{stat.value}</h3>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                  </div>
                );
              })}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Quick Actions */}
              <div className="glass-card p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Acciones Rápidas</h2>
                <div className="space-y-3">
                  <button className="w-full flex items-center space-x-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left">
                    <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Crear Nuevo Contenido</p>
                      <p className="text-sm text-muted-foreground">Añade ejercicios y rutinas</p>
                    </div>
                  </button>
                  
                  <button className="w-full flex items-center space-x-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left">
                    <div className="w-10 h-10 gradient-accent rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Gestionar Usuarios</p>
                      <p className="text-sm text-muted-foreground">Administra perfiles de entrenamiento</p>
                    </div>
                  </button>
                  
                  <button className="w-full flex items-center space-x-3 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors text-left">
                    <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                      <Activity className="w-5 h-5 text-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Ver Reportes</p>
                      <p className="text-sm text-muted-foreground">Analiza el progreso y estadísticas</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="glass-card p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">Actividad Reciente</h2>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm text-foreground">Nueva sesión de entrenamiento completada</p>
                      <p className="text-xs text-muted-foreground">Hace 2 horas</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm text-foreground">Usuario registrado en el sistema</p>
                      <p className="text-xs text-muted-foreground">Hace 4 horas</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm text-foreground">Contenido actualizado en biblioteca</p>
                      <p className="text-xs text-muted-foreground">Hace 1 día</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm text-foreground">Backup de datos completado</p>
                      <p className="text-xs text-muted-foreground">Hace 2 días</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* User Info Card */}
            <div className="mt-6 glass-card p-6">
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
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;