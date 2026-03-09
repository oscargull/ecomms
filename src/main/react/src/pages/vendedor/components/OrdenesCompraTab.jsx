import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { pedidoService } from '../../../services/api/pedidoService';
import { deliveryService } from '../../../services/api/deliveryService';
import Modal from '../../../components/ui/Modal';
import PedidoDetailsModal from '../../../components/modals/PedidoDetailsModal';
import ReceivePedidoModal from '../../../components/modals/ReceivePedidoModal';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

/**
 * Tab de órdenes de compra (pedidos a proveedores)
 */
export default function OrdenesCompraTab({ business }) {
  const [pedidos, setPedidos] = useState([]);
  const [filteredPedidos, setFilteredPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('TODOS');
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [receiveModalOpen, setReceiveModalOpen] = useState(false);
  const [deliveryStatuses, setDeliveryStatuses] = useState({});
  const [deliveryTimers, setDeliveryTimers] = useState({});
  const timerIntervalsRef = useRef({});

  useEffect(() => {
    loadPedidos();
  }, [business]);

  useEffect(() => {
    filterPedidos();
  }, [pedidos, searchTerm, estadoFilter]);

  useEffect(() => {
    const interval = setInterval(() => {
      pedidos.forEach(pedido => {
        const pedidoId = pedido.pedidoId || pedido.pedido_id;
        const estadoEntrega = pedido.estadoEntrega || pedido.estado_entrega;
        
        if (estadoEntrega === 'IN_PROGRESS') {
          checkDeliveryStatus(pedidoId);
        }
      });
    }, 2000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidos]);

  const loadPedidos = async () => {
    try {
      setLoading(true);
      const negocioId = business?.negocioId || business?.negocio_id || business?.id;
      const data = await pedidoService.getByNegocio(negocioId);
      setPedidos(data || []);
    } catch (error) {
      console.error('Error loading pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPedidos = () => {
    let filtered = [...pedidos];

    if (searchTerm) {
      filtered = filtered.filter(p => 
        `#${p.pedidoId || p.pedido_id}`.includes(searchTerm) ||
        (p.proveedor?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (estadoFilter !== 'TODOS') {
      filtered = filtered.filter(p => p.estado === estadoFilter);
    }

    setFilteredPedidos(filtered);
  };

  const getEstadoCount = (estado) => {
    return pedidos.filter(p => p.estado === estado).length;
  };

  const handleViewDetails = (pedido) => {
    setSelectedPedido(pedido);
    setDetailsModalOpen(true);
  };

  const handleReceive = (pedido) => {
    setSelectedPedido(pedido);
    setDetailsModalOpen(false);
    setReceiveModalOpen(true);
  };

  const handleReceiveSuccess = () => {
    setReceiveModalOpen(false);
    loadPedidos();
  };

  const handleStartDelivery = async (pedido) => {
    try {
      const pedidoId = pedido.pedidoId || pedido.pedido_id;
      await deliveryService.startDelivery(pedidoId);
      
      setPedidos(prev => prev.map(p => {
        if ((p.pedidoId || p.pedido_id) === pedidoId) {
          return { ...p, estadoEntrega: 'IN_PROGRESS', estado: 'EN_TRANSITO' };
        }
        return p;
      }));
      
      const estimatedTime = pedido.tiempoEntregaEstimado || pedido.tiempo_entrega_estimado || 40;
      startCountdown(pedidoId, estimatedTime);
      checkDeliveryStatus(pedidoId);
    } catch (error) {
      console.error('Error starting delivery:', error);
      alert('Error al iniciar la entrega: ' + (error.message || 'Error desconocido'));
    }
  };

  const checkDeliveryStatus = async (pedidoId) => {
    try {
      const status = await deliveryService.getDeliveryStatus(pedidoId);
      setDeliveryStatuses(prev => ({ ...prev, [pedidoId]: status }));
      
      if (status.status === 'DELIVERED') {
        setDeliveryTimers(prev => {
          const newTimers = { ...prev };
          delete newTimers[pedidoId];
          return newTimers;
        });
        loadPedidos();
      }
    } catch (error) {
      console.error('Error checking delivery status:', error);
    }
  };

  const startCountdown = (pedidoId, totalSeconds) => {
    if (timerIntervalsRef.current[pedidoId]) {
      clearInterval(timerIntervalsRef.current[pedidoId]);
      delete timerIntervalsRef.current[pedidoId];
    }
    
    let remaining = totalSeconds;
    setDeliveryTimers(prev => ({ ...prev, [pedidoId]: remaining }));
    
    const interval = setInterval(() => {
      remaining--;
      setDeliveryTimers(prev => {
        const newTimers = { ...prev, [pedidoId]: remaining };
        if (remaining <= 0) {
          clearInterval(interval);
          delete timerIntervalsRef.current[pedidoId];
          delete newTimers[pedidoId];
        }
        return newTimers;
      });
    }, 1000);
    
    timerIntervalsRef.current[pedidoId] = interval;
  };

  const formatCurrency = (value) => {
    if (!value) return '€0.00';
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(Number(value));
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      PLANIFICADO: { class: 'bg-warning', text: '🟡 Pendiente' },
      ENVIADO: { class: 'bg-info', text: '🔵 Enviado' },
      EN_TRANSITO: { class: 'bg-primary', text: '🚚 En Tránsito' },
      RECIBIDO: { class: 'bg-success', text: '✓ Recibido' },
      FINALIZADO: { class: 'bg-secondary', text: 'Finalizado' },
      CANCELADO: { class: 'bg-danger', text: 'Cancelado' }
    };
    return badges[estado] || { class: 'bg-secondary', text: estado };
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      {/* Filter Bar */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex gap-2 flex-grow-1">
          <input 
            type="text" 
            className="form-control" 
            placeholder="Buscar por #pedido, proveedor, producto..."
            style={{ maxWidth: '300px' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            className="form-select" 
            style={{ maxWidth: '150px' }}
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value)}
          >
            <option value="TODOS">Estado: Todos</option>
            <option value="PLANIFICADO">Pendientes</option>
            <option value="ENVIADO">Enviados</option>
            <option value="EN_TRANSITO">En Tránsito</option>
            <option value="RECIBIDO">Recibidos</option>
          </select>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="d-flex gap-2 mb-4 flex-wrap">
        <button 
          className={`btn btn-outline-warning btn-sm ${estadoFilter === 'PLANIFICADO' ? 'active' : ''}`}
          onClick={() => setEstadoFilter('PLANIFICADO')}
        >
          🟡 Pendientes ({getEstadoCount('PLANIFICADO')})
        </button>
        <button 
          className={`btn btn-outline-info btn-sm ${estadoFilter === 'ENVIADO' ? 'active' : ''}`}
          onClick={() => setEstadoFilter('ENVIADO')}
        >
          🔵 Enviados ({getEstadoCount('ENVIADO')})
        </button>
        <button 
          className={`btn btn-outline-primary btn-sm ${estadoFilter === 'EN_TRANSITO' ? 'active' : ''}`}
          onClick={() => setEstadoFilter('EN_TRANSITO')}
        >
          🚚 En Tránsito ({getEstadoCount('EN_TRANSITO')})
        </button>
        <button 
          className={`btn btn-outline-success btn-sm ${estadoFilter === 'RECIBIDO' ? 'active' : ''}`}
          onClick={() => setEstadoFilter('RECIBIDO')}
        >
          ✓ Recibidos ({getEstadoCount('RECIBIDO')})
        </button>
        <button 
          className={`btn btn-outline-secondary btn-sm ${estadoFilter === 'TODOS' ? 'active' : ''}`}
          onClick={() => setEstadoFilter('TODOS')}
        >
          Todos
        </button>
      </div>

      {/* Order Cards */}
      {filteredPedidos.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-cart-check fs-1 text-muted mb-3 d-block"></i>
          <h5 className="text-muted">No hay pedidos</h5>
          <p className="text-muted">Crea tu primer pedido a un proveedor</p>
        </div>
      ) : (
        <div>
          {filteredPedidos.map(pedido => {
            const pedidoId = pedido.pedidoId || pedido.pedido_id;
            const estadoBadge = getEstadoBadge(pedido.estado);
            const estadoEntrega = pedido.estadoEntrega || pedido.estado_entrega || 'PENDING';
            const tiempoEstimado = pedido.tiempoEntregaEstimado || pedido.tiempo_entrega_estimado;
            const tiempoReal = pedido.tiempoEntregaReal || pedido.tiempo_entrega_real;
            const remainingTime = deliveryTimers[pedidoId] !== undefined ? deliveryTimers[pedidoId] : null;
            
            const getDeliveryStatusBadge = () => {
              switch (estadoEntrega) {
                case 'PENDING':
                  return <span className="badge bg-secondary">⏳ Pendiente</span>;
                case 'IN_PROGRESS':
                  return (
                    <span className="badge bg-primary">
                      🚚 En Camino {remainingTime !== null && remainingTime >= 0 && `(${remainingTime}s)`}
                    </span>
                  );
                case 'DELIVERED':
                  return <span className="badge bg-success">✓ Entregado</span>;
                case 'FAILED':
                  return <span className="badge bg-danger">❌ Fallido</span>;
                default:
                  return null;
              }
            };

            return (
              <div key={pedidoId} className="card mb-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <span className={`badge ${estadoBadge.class} me-2`}>
                        {estadoBadge.text}
                      </span>
                      <strong>#{pedidoId}</strong>
                      {getDeliveryStatusBadge()}
                    </div>
                    <div className="text-end">
                      <strong>{formatCurrency(pedido.precioTotal || pedido.precio_total)}</strong>
                    </div>
                  </div>
                  
                  <div className="mb-2">
                    <small className="text-muted">
                      📅 {formatDate(pedido.fechaPedido || pedido.fecha_pedido)}
                      {tiempoEstimado && (
                        <> · Tiempo estimado: {tiempoEstimado}s</>
                      )}
                      {tiempoReal && (
                        <> · Tiempo real: {tiempoReal}s</>
                      )}
                    </small>
                  </div>

                  <div className="d-flex gap-2 flex-wrap">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => handleViewDetails(pedido)}
                    >
                      Ver Detalles
                    </button>
                    {estadoEntrega === 'PENDING' && pedido.estado === 'PLANIFICADO' && (
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleStartDelivery(pedido)}
                      >
                        🚚 Iniciar Entrega
                      </button>
                    )}
                    {(pedido.estado === 'EN_TRANSITO' || pedido.estado === 'ENVIADO') && estadoEntrega === 'DELIVERED' && (
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => handleReceive(pedido)}
                      >
                        Marcar Recibido
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {detailsModalOpen && selectedPedido && (
        <Modal isOpen={detailsModalOpen} handleClose={() => setDetailsModalOpen(false)}>
          <PedidoDetailsModal
            pedidoId={selectedPedido.pedidoId || selectedPedido.pedido_id}
            onClose={() => setDetailsModalOpen(false)}
            onReceive={handleReceive}
          />
        </Modal>
      )}

      {/* Receive Modal */}
      {receiveModalOpen && selectedPedido && (
        <Modal isOpen={receiveModalOpen} handleClose={() => setReceiveModalOpen(false)}>
          <ReceivePedidoModal
            pedido={selectedPedido}
            onClose={() => setReceiveModalOpen(false)}
            onSuccess={handleReceiveSuccess}
          />
        </Modal>
      )}
    </div>
  );
}

OrdenesCompraTab.propTypes = {
  business: PropTypes.object.isRequired
};

