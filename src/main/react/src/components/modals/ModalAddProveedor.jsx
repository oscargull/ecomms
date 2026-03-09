import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { proveedorService } from '../../services/api/proveedorService';
import LoadingSpinner from '../ui/LoadingSpinner';

/**
 * Modal para añadir un proveedor a un negocio
 */
export default function ModalAddProveedor({ business, onSuccess }) {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProveedores();
  }, []);

  const loadProveedores = async () => {
    try {
      setLoading(true);
      const data = await proveedorService.getAll();
      setProveedores(data || []);
    } catch (error) {
      console.error('Error loading proveedores:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProveedor = async (proveedor) => {
    const negocioId = business?.negocioId ?? business?.negocio_id ?? business?.id;

    if (!negocioId) {
      console.error('No hay negocio seleccionado');
      return;
    }

    try {
      await proveedorService.addProveedorToNegocio(
        negocioId,
        proveedor.proveedor_id || proveedor.proveedorId
      );
      onSuccess?.();
    } catch (error) {
      console.error('Error adding proveedor:', error);
      alert('Error al añadir proveedor');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h4 className="mb-3">Añadir Proveedor</h4>
      {proveedores.length === 0 ? (
        <p className="text-muted">No hay proveedores disponibles</p>
      ) : (
        <div className="list-group">
          {proveedores.map((proveedor) => (
            <ProveedorListItem
              key={proveedor.proveedor_id || proveedor.proveedorId}
              proveedor={proveedor}
              onSelect={handleSelectProveedor}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProveedorListItem({ proveedor, onSelect }) {
  if (!proveedor) return null;

  const nombre = proveedor.nombre || 'Sin nombre';
  const ciudad = proveedor.ciudad;
  const tipo = proveedor.tipo;
  const valoracion = proveedor.valoracion_promedio ?? proveedor.valoracionPromedio;

  return (
    <button
      type="button"
      className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
      onClick={() => onSelect?.(proveedor)}
    >
      <div className="text-start">
        <div className="fw-semibold">
          <span role="img" aria-label="building" className="me-2">🏢</span>
          {nombre}
        </div>
        {tipo && (
          <div className="mt-1">
            <span className="badge bg-secondary-subtle text-secondary">
              <i className="bi bi-tag me-1" />
              {tipo}
            </span>
          </div>
        )}
        <small className="text-muted d-block">
          {ciudad}
          {valoracion != null && <> · ⭐ {Number(valoracion).toFixed(1)}/5</>}
        </small>
      </div>
      <span className="badge bg-primary-subtle text-primary">Seleccionar</span>
    </button>
  );
}

ModalAddProveedor.propTypes = {
  business: PropTypes.object.isRequired,
  onSuccess: PropTypes.func
};

ProveedorListItem.propTypes = {
  proveedor: PropTypes.object.isRequired,
  onSelect: PropTypes.func
};

