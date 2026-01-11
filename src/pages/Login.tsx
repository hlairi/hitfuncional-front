import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { toast } from '../hooks/use-toast';
import HitLogo from '../components/HitLogo';
import '../styles/hit-logo.css';

const Login = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login(credentials);
      toast({
        title: "¡Bienvenido!",
        description: "Has iniciado sesión correctamente.",
      });
      navigate('/dashboard');
    } catch (error) {
      setError('Credenciales inválidas. Verifica tu email y contraseña.');
      toast({
        title: "Error de autenticación",
        description: "Credenciales inválidas. Inténtalo de nuevo.",
        variant: "destructive",
      });
    }
  };

  const fillTestCredentials = () => {
    setCredentials({
      email: 'admin@hitfuncional.com',
      password: 'admin123'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card/95 backdrop-blur-sm border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <div className="flex items-center">
              <HitLogo className="text-foreground" />
            </div>
          </div>
        </div>
      </header>

      <div className="flex items-center justify-center p-4 min-h-[calc(100vh-72px)]">
        <div className="w-full max-w-md">
          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Iniciar Sesión</h1>
            <p className="text-muted-foreground">Accede a tu cuenta de entrenamiento</p>
          </div>

          {/* Login Form */}
          <div className="glass-card p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6 text-center">Iniciar Sesión</h2>

            {error && (
              <div className="bg-destructive/20 border border-destructive/50 text-destructive px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={credentials.email}
                  onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                  className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="admin@hitfuncional.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 gradient-primary text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 shadow-lg"
              >
                {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </button>
            </form>

            {/* Test Credentials */}
            <div className="mt-8 pt-6 border-t border-border">
              <div className="text-center text-sm text-muted-foreground">
                <p className="mb-4">Credenciales de prueba:</p>
                <button
                  onClick={fillTestCredentials}
                  className="inline-flex flex-col items-center space-y-1 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <p className="font-mono text-primary">admin@hitfuncional.com</p>
                  <p className="font-mono text-primary">admin123</p>
                  <p className="text-xs text-muted-foreground">Click para completar</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;