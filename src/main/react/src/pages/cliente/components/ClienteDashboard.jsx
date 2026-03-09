// Dashboard for CLIENTE role
import GridRow from '../../../components/grid/GridRow';
import GridColumn from '../../../components/grid/GridColumn';

export default function ClienteDashboard() {
  return (
    <div>
      <h2 className="mb-4">Mi Dashboard</h2>
      
      <GridRow gutter={3}>
        <GridColumn md={6} lg={4}>
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="bi bi-receipt me-2"></i>
                Pedidos Recientes
              </h5>
              <p className="card-text text-muted">
                Tus últimos pedidos aparecerán aquí
              </p>
            </div>
          </div>
        </GridColumn>

        <GridColumn md={6} lg={4}>
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="bi bi-shop me-2"></i>
                Tiendas Favoritas
              </h5>
              <p className="card-text text-muted">
                Tus tiendas favoritas aparecerán aquí
              </p>
            </div>
          </div>
        </GridColumn>

        <GridColumn md={6} lg={4}>
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="bi bi-cart me-2"></i>
                Carrito
              </h5>
              <p className="card-text text-muted">
                Productos en tu carrito
              </p>
            </div>
          </div>
        </GridColumn>
      </GridRow>
    </div>
  );
}

