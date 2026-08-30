import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { pedidoService } from '../../../services/api/pedidoService';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

/**
 * Tab de historial de pedidos
 */
export default function HistorialPedidosTab({ business }) {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalComprado: 0,
    totalPedidos: 0,
    pedidoPromedio: 0
  });

  useEffect(() => {
    loadHistorial();
  }, [business]);

  const loadHistorial = async () => {
    try {
      setLoading(true);
      const negocioId = business?.business_id || business?.businessId || business?.id;
      const data = await pedidoService.getByNegocio(negocioId);
      setPedidos(data || []);

      // calcula estadísticas
      const recibidos = data?.filter(p => p.status === 'RECEIVED' || p.status === 'COMPLETED') || [];
      const totalComprado = recibidos.reduce((sum, p) => 
        sum + Number(p.total_price || 0), 0
      );
      const totalPedidos = recibidos.length;
      const pedidoPromedio = totalPedidos > 0 ? totalComprado / totalPedidos : 0;

      setStats({ totalComprado, totalPedidos, pedidoPromedio });
    } catch (error) {
      console.error('Error loading historial:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(Number(value));
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      {/* Filters */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex gap-2 flex-grow-1">
          <input 
            type="text" 
            className="form-control" 
            placeholder="Buscar..."
            style={{ maxWidth: '300px' }}
          />
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary">
            <i className="bi bi-download me-2"></i>Exportar CSV
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted text-uppercase small mb-2">Total Comprado</h6>
              <h3 className="mb-0 fw-bold">{formatCurrency(stats.totalComprado)}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted text-uppercase small mb-2">Órdenes</h6>
              <h3 className="mb-0 fw-bold">{stats.totalPedidos}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted text-uppercase small mb-2">Pedido Promedio</h6>
              <h3 className="mb-0 fw-bold">{formatCurrency(stats.pedidoPromedio)}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Order List */}
      {pedidos.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-clock-history fs-1 text-muted mb-3 d-block"></i>
          <h5 className="text-muted">No hay historial de pedidos</h5>
        </div>
      ) : (
        <div>
          {pedidos.map(pedido => (
            <div key={pedido.order_id} className="card mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <strong>#{pedido.order_id}</strong>
                    <span className="badge bg-success ms-2">✓ Recibido</span>
                    <div className="small text-muted mt-1">
                      {formatDate(pedido.order_date)}
                    </div>
                  </div>
                  <div className="text-end">
                    <strong>{formatCurrency(pedido.total_price)}</strong>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

HistorialPedidosTab.propTypes = {
  business: PropTypes.object.isRequired
};

