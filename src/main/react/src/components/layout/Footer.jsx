// componente de pie de página con Bootstrap
import { Link } from 'react-router-dom';
import GridContainer from '../grid/GridContainer';
import GridRow from '../grid/GridRow';
import GridColumn from '../grid/GridColumn';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark text-light mt-auto py-2">
      <GridContainer>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center align-items-md-start gap-2 gap-md-3">
          {/* Links Section */}
          <div className="d-flex flex-wrap align-items-center gap-2 gap-md-3">
            <Link to="/about" className="text-light text-decoration-none small">
              Acerca de
            </Link>
            <span className="text-secondary d-none d-md-inline"></span>
            <a href="#" className="text-light text-decoration-none small">
              Términos y Condiciones
            </a>
            <span className="text-secondary d-none d-md-inline"></span>
            <a href="#" className="text-light text-decoration-none small">
              Política de Privacidad
            </a>
          </div>

          {/* Contact Section */}
          <div className="d-flex flex-wrap align-items-center gap-2 gap-md-3 small">
            <span>
              <i className="bi bi-envelope me-1"></i>
              contacto@amazin.com
            </span>
            <span className="text-secondary d-none d-md-inline"></span>
            <span>
              <i className="bi bi-telephone me-1"></i>
              +34 900 000 000
            </span>
          </div>

          {/* Copyright */}
          <div className="text-center text-md-end small text-secondary">
            &copy; {currentYear} Amazin
          </div>
        </div>
      </GridContainer>
    </footer>
  );
}

