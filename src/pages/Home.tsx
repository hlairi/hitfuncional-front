import { Link } from 'react-router-dom';
import { Zap, Clock, User, Target, Play, Star } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: Zap,
      title: 'Entrenamientos Efectivos',
      description: 'Rutinas científicamente diseñadas para maximizar resultados en mínimo tiempo.'
    },
    {
      icon: Clock,
      title: 'Flexibilidad Total',
      description: 'Entrena cuando quieras, donde quieras. Sin horarios fijos ni gimnasios.'
    },
    {
      icon: User,
      title: 'Seguimiento Personal',
      description: 'Monitorea tu progreso y recibe recomendaciones personalizadas.'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass-card border-x-0 border-t-0 rounded-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-foreground">HIT FUNCIONAL</span>
            </div>
            
            <Link 
              to="/login"
              className="gradient-primary text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
            >
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            Transforma tu cuerpo con
            <span className="text-primary"> HIT Training</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Plataforma de entrenamiento personalizado con rutinas HIIT, yoga, fuerza y más. 
            Alcanza tus objetivos fitness desde cualquier lugar.
          </p>
          <Link 
            to="/login"
            className="gradient-primary text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-200 hover:scale-105 hover:opacity-90 inline-flex items-center space-x-2"
          >
            <Play className="w-5 h-5" />
            <span>Comenzar Ahora</span>
          </Link>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">500+</div>
              <p className="text-muted-foreground">Entrenamientos Disponibles</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-accent mb-2">10k+</div>
              <p className="text-muted-foreground">Usuarios Activos</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">95%</div>
              <p className="text-muted-foreground">Satisfacción del Cliente</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-foreground text-center mb-12">¿Por qué elegir HIT Training?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="glass-card p-8 text-center hover:border-primary/50 transition-colors">
                <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-4">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-foreground text-center mb-12">Categorías de Entrenamiento</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {['HIIT', 'Yoga', 'Fuerza', 'Funcional'].map((category, index) => (
              <div key={category} className="glass-card p-6 text-center hover:border-primary/50 transition-colors group">
                <div className="w-12 h-12 gradient-accent rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{category}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-12">Lo que dicen nuestros usuarios</h2>
          
          <div className="glass-card p-8">
            <div className="flex justify-center mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-primary fill-current" />
              ))}
            </div>
            <blockquote className="text-lg text-muted-foreground mb-6">
              "HIT Training cambió completamente mi rutina de ejercicio. Los entrenamientos son efectivos, 
              divertidos y perfectos para mi horario ocupado. ¡Altamente recomendado!"
            </blockquote>
            <cite className="text-foreground font-semibold">María González, Usuaria Premium</cite>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-6">¿Listo para comenzar?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Únete a miles de personas que ya están transformando sus vidas con HIT Training.
          </p>
          <Link 
            to="/login"
            className="gradient-primary text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all duration-200 hover:scale-105 hover:opacity-90 inline-flex items-center space-x-2"
          >
            <Play className="w-5 h-5" />
            <span>Comenzar Gratis</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold text-foreground">HIT FUNCIONAL</span>
              </div>
              <p className="text-muted-foreground mb-4">
                La plataforma líder en entrenamiento funcional y de alta intensidad.
              </p>
            </div>
            
            <div>
              <h3 className="text-foreground font-semibold mb-4">Enlaces</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link to="/login" className="hover:text-primary transition-colors">Iniciar Sesión</Link></li>
                <li><a href="#" className="hover:text-primary transition-colors">Sobre Nosotros</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Contacto</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-foreground font-semibold mb-4">Soporte</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Centro de Ayuda</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Términos</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center">
            <p className="text-muted-foreground">&copy; 2024 HIT Training Platform. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;