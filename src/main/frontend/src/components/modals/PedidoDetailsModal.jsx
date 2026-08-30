import { useState, useEffect } from 'react';
import { pedidoService } from '../../services/api/pedidoService';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function PedidoDetailsModal({ pedidoId, onClose, onReceive }) {
  const [pedido, setPedido] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPedidoDetails();
  }, [pedidoId]);

  const loadPedidoDetails = async () => {
    try {
      setLoading(true);
      const response = await pedidoService.getWithItems(pedidoId);
      if (response?.order) {
        setPedido(response.order);
        setItems(response.items || []);
      }
    } catch (error) {
      console.error('Error loading pedido details:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return '—';
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(Number(value));
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      PLANNED: { class: 'bg-warning', text: '🟡 Pendiente' },
      SHIPPED: { class: 'bg-info', text: '🔵 Enviado' },
      IN_TRANSIT: { class: 'bg-primary', text: '🚚 En Tránsito' },
      RECEIVED: { class: 'bg-success', text: '✓ Recibido' },
      COMPLETED: { class: 'bg-secondary', text: 'Finalizado' },
      CANCELLED: { class: 'bg-danger', text: 'Cancelado' }
    };
    return badges[estado] || { class: 'bg-secondary', text: estado };
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!pedido) {
    return <p>Pedido no encontrado</p>;
  }

  const estadoBadge = getEstadoBadge(pedido.status);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>Orden de Compra #{pedido.order_id}</h4>
        <span className={`badge ${estadoBadge.class}`}>{estadoBadge.text}</span>
      </div>

      <div className="mb-4">
        <h6>Productos Pedidos ({items.length} items)</h6>
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {items.map(item => (
            <div key={item.order_item_id} className="card mb-2">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between">
                  <div>
                    <strong>Producto ID: {item.product_id}</strong>
                    <div className="small text-muted">
                      Cantidad: {item.quantity} unidades
                    </div>
                    <div className="small">
                      Precio unitario: {formatCurrency(item.unit_price)}
                    </div>
                  </div>
                  <div className="text-end">
                    <strong>{formatCurrency(item.subtotal)}</strong>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-top pt-3 mb-3">
        <div className="d-flex justify-content-between">
          <strong>Total:</strong>
          <strong>{formatCurrency(pedido.total_price)}</strong>
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2">
        {(pedido.status === 'IN_TRANSIT' || pedido.status === 'SHIPPED') && onReceive && (
          <button
            className="btn btn-success"
            onClick={() => onReceive(pedido)}
          >
            Marcar como Recibido
          </button>
        )}
        <button className="btn btn-secondary" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  );
}

