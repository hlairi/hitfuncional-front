import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { User, Mail, Shield, Calendar, Edit } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex min-h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">Perfil de Usuario</h1>
              <p className="text-muted-foreground">
                Gestiona tu información personal y configuración de cuenta.
              </p>
            </div>

            {/* Profile Card */}
            <div className="glass-card p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-6">
                  <div className="w-20 h-20 gradient-primary rounded-2xl flex items-center justify-center">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-1">
                      {user?.full_name || user?.username}
                    </h2>
                    <p className="text-muted-foreground mb-2">{user?.email}</p>
                    <div className="flex items-center space-x-2">
                      <Shield className="w-4 h-4 text-primary" />
                      <span className="text-sm text-primary font-medium">
                        {user?.is_admin ? 'Administrador' : 'Usuario'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
                >
                  <Edit className="w-4 h-4" />
                  <span>{isEditing ? 'Cancelar' : 'Editar'}</span>
                </button>
              </div>

              {/* Profile Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="flex items-center space-x-2 text-sm font-medium text-muted-foreground mb-2">
                      <User className="w-4 h-4" />
                      <span>Nombre de Usuario</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        defaultValue={user?.username}
                        className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                    ) : (
                      <p className="text-foreground font-medium p-3 bg-muted/30 rounded-lg">
                        {user?.username}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center space-x-2 text-sm font-medium text-muted-foreground mb-2">
                      <Mail className="w-4 h-4" />
                      <span>Email</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="email"
                        defaultValue={user?.email}
                        className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                    ) : (
                      <p className="text-foreground font-medium p-3 bg-muted/30 rounded-lg">
                        {user?.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="flex items-center space-x-2 text-sm font-medium text-muted-foreground mb-2">
                      <User className="w-4 h-4" />
                      <span>Nombre Completo</span>
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        defaultValue={user?.full_name || ''}
                        placeholder="Ingresa tu nombre completo"
                        className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                    ) : (
                      <p className="text-foreground font-medium p-3 bg-muted/30 rounded-lg">
                        {user?.full_name || 'No especificado'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center space-x-2 text-sm font-medium text-muted-foreground mb-2">
                      <Shield className="w-4 h-4" />
                      <span>Rol</span>
                    </label>
                    <p className="text-foreground font-medium p-3 bg-muted/30 rounded-lg">
                      {user?.is_admin ? 'Administrador' : 'Usuario'}
                    </p>
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-border">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-2 border border-border rounded-lg text-foreground hover:bg-muted/50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button className="px-6 py-2 gradient-primary text-white rounded-lg hover:opacity-90 transition-opacity">
                    Guardar Cambios
                  </button>
                </div>
              )}
            </div>

            {/* Account Status */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Estado de la Cuenta</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg">
                  <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Estado</p>
                    <p className="text-sm text-primary">
                      {user?.is_active ? 'Activo' : 'Inactivo'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg">
                  <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Miembro desde</p>
                    <p className="text-sm text-muted-foreground">Enero 2024</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg">
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                    <User className="w-5 h-5 text-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">ID de Usuario</p>
                    <p className="text-sm text-muted-foreground">#{user?.id}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;