import { useState, useEffect } from 'react';
import { pedidoService } from '../../services/api/pedidoService';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function ReceivePedidoModal({ pedido, onClose, onSuccess }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [discrepancies, setDiscrepancies] = useState({});

  useEffect(() => {
    loadPedidoItems();
  }, [pedido]);

  const loadPedidoItems = async () => {
    try {
      setLoading(true);
      const response = await pedidoService.getWithItems(pedido.pedidoId || pedido.pedido_id);
      if (response?.items) {
        // inicializa cantidades recibidas con cantidades pedidas
        const initialItems = response.items.map(item => ({
          ...item,
          cantidadRecibida: item.cantidad || item.cantidad_pedida || 0
        }));
        setItems(initialItems);
      }
    } catch (error) {
      console.error('Error loading pedido items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (itemId, cantidad) => {
    setItems(items =>
      items.map(item => {
        if ((item.pedidoItemId || item.pedido_item_id) === itemId) {
          const orderedQty = item.cantidad || item.cantidad_pedida || 0;
          const receivedQty = parseInt(cantidad) || 0;
          
          // rastrea discrepancias
          if (receivedQty !== orderedQty) {
            setDiscrepancies(prev => ({
              ...prev,
              [itemId]: { ordered: orderedQty, received: receivedQty }
            }));
          } else {
            setDiscrepancies(prev => {
              const newDiscrepancies = { ...prev };
              delete newDiscrepancies[itemId];
              return newDiscrepancies;
            });
          }
          
          return { ...item, cantidadRecibida: receivedQty };
        }
        return item;
      })
    );
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      
      const itemsToReceive = items.map(item => ({
        productoId: item.productoId || item.producto_id,
        cantidad: item.cantidadRecibida,
        precioUnitario: item.precioUnitario || item.precio_unitario
      }));

      await pedidoService.recibirPedido(pedido.pedidoId || pedido.pedido_id, itemsToReceive);
      
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error receiving pedido:', error);
      alert('Error al recibir el pedido: ' + (error.message || 'Error desconocido'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h4 className="mb-3">Recepción de Pedido #{pedido.pedidoId || pedido.pedido_id}</h4>
      <p className="text-muted mb-4">Verifica las cantidades recibidas:</p>

      <div style={{ maxHeight: '400px', overflowY: 'auto', marginBottom: '20px' }}>
        {items.map(item => {
          const itemId = item.pedidoItemId || item.pedido_item_id;
          const orderedQty = item.cantidad || item.cantidad_pedida || 0;
          const receivedQty = item.cantidadRecibida || 0;
          const hasDiscrepancy = discrepancies[itemId];

          return (
            <div key={itemId} className="card mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <strong>Producto ID: {item.productoId || item.producto_id}</strong>
                    <div className="small text-muted">
                      Pedido: {orderedQty} unidades
                    </div>
                  </div>
                  {hasDiscrepancy && (
                    <span className="badge bg-warning">⚠️ Diferencia</span>
                  )}
                </div>
                
                <div className="mb-2">
                  <label className="form-label small">Recibido:</label>
                  <input
                    type="number"
                    className="form-control"
                    value={receivedQty}
                    onChange={(e) => handleQuantityChange(itemId, e.target.value)}
                    min="0"
                  />
                </div>

                {hasDiscrepancy && (
                  <div className="alert alert-warning py-2 mb-0">
                    <small>
                      Diferencia: {hasDiscrepancy.received - hasDiscrepancy.ordered > 0 ? '+' : ''}
                      {hasDiscrepancy.received - hasDiscrepancy.ordered} unidades
                    </small>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {Object.keys(discrepancies).length > 0 && (
        <div className="alert alert-info mb-3">
          <small>
            ⚠️ Se detectaron diferencias en {Object.keys(discrepancies).length} producto(s).
            ¿Deseas contactar al proveedor?
          </small>
        </div>
      )}

      <div className="d-flex justify-content-end gap-2">
        <button className="btn btn-secondary" onClick={onClose} disabled={submitting}>
          Cancelar
        </button>
        <button
          className="btn btn-success"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? 'Procesando...' : '✓ Confirmar Recepción'}
        </button>
      </div>
    </div>
  );
}

