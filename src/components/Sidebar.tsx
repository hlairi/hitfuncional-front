import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  BookOpen,
  Home,
  X,
  Settings
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar = ({ isOpen = true, onClose }: SidebarProps) => {
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = [
    {
      title: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Perfil',
      path: '/profile',
      icon: User,
    },
    {
      title: 'Contenido',
      path: '/content',
      icon: BookOpen,
    },
  ];

  // Agregar gestión de contenido para administradores
  if (user?.is_admin) {
    menuItems.push({
      title: 'Gestión de Contenido',
      path: '/admin/content',
      icon: Settings,
    });
  }

  const isActivePath = (path: string) => location.pathname === path;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
          aria-label="Cerrar menú lateral"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onClose?.()}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 min-h-screen w-56 sm:w-64 bg-card border-r border-border z-50 transform transition-transform duration-300 ease-in-out
          lg:relative lg:translate-x-0 lg:z-auto lg:min-h-screen
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        aria-label="Menú de navegación principal"
      >
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-border lg:hidden">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">HIT FUNCIONAL</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted/50 transition-colors"
            aria-label="Cerrar menú lateral"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 sm:p-6">
          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = isActivePath(item.path);
              
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                    ${isActive 
                      ? 'bg-primary text-primary-foreground shadow-lg' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.title}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;