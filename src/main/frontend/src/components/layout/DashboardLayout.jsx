// DashboardLayout - para página Home con área de contenido fija
// usa Navbar + Footer con área de contenido de altura fija que permite scroll interno
// esto permite que vistas como ClienteCatalogo hagan scroll internamente

import Navbar from './Navbar';
import Footer from './Footer';

export default function DashboardLayout({ 
  children, 
  isAuthenticated = false, 
  userRole = null,
  onLoginClick,
  onRegisterClick,
  onLogout
}) {
  return (
    <div className="d-flex flex-column" style={{ height: '100vh', overflowX: 'hidden' }}>
      <Navbar 
        isAuthenticated={isAuthenticated}
        userRole={userRole}
        onLoginClick={onLoginClick}
        onRegisterClick={onRegisterClick}
        onLogout={onLogout}
      />
      <main 
        className="flex-grow-1" 
        style={{ 
          height: 'calc(100vh - 56px)', // Navbar height
          overflow: 'hidden', // Prevent main from scrolling, let children handle it
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}

