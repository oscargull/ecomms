// MainLayout - para páginas con contenido desplazable (Welcome, About, Productos, etc.)
// usa Navbar + Footer con área de contenido principal desplazable

import Navbar from './Navbar';
import Footer from './Footer';

export default function MainLayout({ 
  children, 
  isAuthenticated = false, 
  userRole = null,
  onLoginClick,
  onRegisterClick,
  onLogout
}) {
  return (
    <div className="d-flex flex-column min-vh-100" style={{ overflowX: 'hidden' }}>
      <Navbar 
        isAuthenticated={isAuthenticated}
        userRole={userRole}
        onLoginClick={onLoginClick}
        onRegisterClick={onRegisterClick}
        onLogout={onLogout}
      />
      <main className="flex-grow-1" style={{ overflowY: 'auto', overflowX: 'hidden' }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

