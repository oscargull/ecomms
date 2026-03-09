import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { proveedorService } from '../../../services/api/proveedorService';
import ProveedorCard from '../../../components/cards/ProveedorCard';
import Modal from '../../../components/ui/Modal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalAddProveedor from '../../../components/modals/ModalAddProveedor';

/**
 * Tab de proveedores
 */
export default function ProveedoresTab({ business, onNewOrder }) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProveedores();
  }, []);

  const loadProveedores = async () => {
    try {
      setLoading(true);
      const data = await proveedorService.getProveedoresByNegocio(business.negocio_id);
      setProveedores(data || []);
    } catch (error) {
      console.error('Error loading proveedores:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <input 
          type="text" 
          className="form-control" 
          placeholder="Buscar proveedor..."
          style={{ maxWidth: '300px' }}
        />
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <i className="bi bi-plus-circle me-2"></i>
          Añadir Proveedor
        </button>
      </div>

      {proveedores.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-truck fs-1 text-muted mb-3 d-block"></i>
          <h5 className="text-muted">No hay proveedores registrados</h5>
          <p className="text-muted">Añade proveedores para gestionar tus pedidos</p>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <i className="bi bi-plus-circle me-2"></i>
            Añadir Primer Proveedor
          </button>
        </div>
      ) : (
        <div>
          {proveedores.map(proveedor => (
            <ProveedorCard
              key={proveedor.proveedorId || proveedor.proveedor_id}
              proveedor={proveedor}
              onNewOrder={(prov) => {
                onNewOrder?.(prov);
              }}
            />
          ))}
        </div>
      )}

      {isModalOpen && (
        <Modal isOpen={isModalOpen} handleClose={() => setModalOpen(false)}>
          <ModalAddProveedor business={business} onSuccess={() => {
            setModalOpen(false);
            loadProveedores();
          }} />
        </Modal>
      )}
    </div>
  );
}

ProveedoresTab.propTypes = {
  business: PropTypes.object.isRequired,
  onNewOrder: PropTypes.func
};

