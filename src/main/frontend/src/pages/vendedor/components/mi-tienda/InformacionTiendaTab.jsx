import PropTypes from 'prop-types';

export default function InformacionTiendaTab({ business }) {
  return (
    <div>
      <div className="row">
        <div className="col-md-8">
          <h5 className="mb-4">Información de la Tienda</h5>
          <div className="mb-3">
            <label className="form-label">Descripción de la tienda</label>
            <textarea
              className="form-control"
              rows="4"
              placeholder="Describe tu negocio..."
              defaultValue={business?.descripcion || ''}
            ></textarea>
          </div>
          <div className="mb-3">
            <label className="form-label">Horario de atención</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej: Lunes a Viernes 9:00-20:00"
              defaultValue={business?.openingHours}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Zona de entrega / Radio (km)</label>
            <input
              type="number"
              className="form-control"
              placeholder="5"
              defaultValue={business?.radioEntrega}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Pedido mínimo (€)</label>
            <input
              type="number"
              className="form-control"
              placeholder="10.00"
              step="0.01"
              defaultValue={business?.pedidoMinimo}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Gastos de envío (€)</label>
            <input
              type="number"
              className="form-control"
              placeholder="2.50"
              step="0.01"
              defaultValue={business?.gastoEnvio}
            />
          </div>
          <button className="btn btn-primary">
            <i className="bi bi-save me-2"></i>
            Guardar Cambios
          </button>
        </div>
        <div className="col-md-4">
          <div className="card border">
            <div className="card-header bg-light">
              <h6 className="mb-0">Vista de Cliente</h6>
            </div>
            <div className="card-body">
              <p className="text-muted small">Vista previa de cómo los clientes verán tu tienda</p>
              <button className="btn btn-outline-primary btn-sm w-100">
                Ver Vista Completa
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

InformacionTiendaTab.propTypes = {
  business: PropTypes.object
};

