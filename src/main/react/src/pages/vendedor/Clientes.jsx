// Clientes - Customer Management
import { useEffect, useState } from 'react';
import { useBusiness } from '../../context/BusinessContext';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { negocioService } from '../../services/api/negocioService';

export default function Clientes() {
  const { myBusiness } = useBusiness();
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [segmentFilter, setSegmentFilter] = useState('Todos');

  // Wait for auth check to complete before redirecting
  if (authLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || userRole !== 'VENDEDOR') {
    navigate('/');
    return null;
  }

  if (!myBusiness) {
    return (
      <DashboardLayout isAuthenticated={isAuthenticated} userRole={userRole} onLogout={logout}>
        <div className="d-flex h-100">
          <Sidebar isOpen={sidePanelOpen} onClose={() => setSidePanelOpen(false)} />
          <div className="flex-grow-1 p-4">
            <div className="alert alert-warning">
              Selecciona un negocio para acceder a Clientes
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  useEffect(() => {
    const loadClientes = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await negocioService.getClientesForNegocio(
          myBusiness.negocio_id ?? myBusiness.negocioId
        );
        const data = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
        setClientes(data);
      } catch (err) {
        console.error('Error cargando clientes del negocio:', err);
        setError('No se pudieron cargar los clientes de tu tienda.');
      } finally {
        setLoading(false);
      }
    };
    loadClientes();
  }, [myBusiness]);

  const filteredClientes = clientes.filter((c) => {
    if (segmentFilter === 'VIP') {
      return c.vip;
    }
    return true;
  });

  const handleToggleVip = async (clienteId, currentVip) => {
    try {
      const negocioId = myBusiness.negocio_id ?? myBusiness.negocioId;
      await negocioService.setClienteVip(negocioId, clienteId, !currentVip);
      setClientes((prev) =>
        prev.map((c) =>
          c.clienteId === clienteId
            ? {
                ...c,
                vip: !currentVip,
              }
            : c
        )
      );
    } catch (err) {
      console.error('Error actualizando VIP:', err);
      alert('No se pudo actualizar el estado VIP del cliente.');
    }
  };

  return (
    <DashboardLayout isAuthenticated={isAuthenticated} userRole={userRole} onLogout={logout}>
      <div className="d-flex h-100">
        <Sidebar isOpen={sidePanelOpen} onClose={() => setSidePanelOpen(false)} />
        <div 
          className="flex-grow-1 d-flex flex-column"
          style={{ 
            width: sidePanelOpen ? 'calc(100% - 280px)' : '100%',
            transition: 'width 0.3s ease',
            overflow: 'hidden'
          }}
        >
          <div className="bg-white border-bottom p-3 d-flex align-items-center" style={{ flexShrink: 0 }}>
            <button
              className="btn btn-outline-secondary me-3"
              onClick={() => setSidePanelOpen(!sidePanelOpen)}
            >
              <i className={`bi bi-${sidePanelOpen ? 'chevron-left' : 'list'}`}></i>
            </button>
          </div>
          <div className="flex-grow-1 overflow-auto p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h1 className="display-6 fw-bold">Clientes</h1>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-body">
                {/* Filters */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="d-flex gap-2 flex-grow-1">
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Buscar cliente..."
                      style={{ maxWidth: '300px' }}
                    />
                    <select
                      className="form-select"
                      style={{ maxWidth: '200px' }}
                      value={segmentFilter}
                      onChange={(e) => setSegmentFilter(e.target.value)}
                    >
                      <option value="Todos">Segmento: Todos</option>
                      <option value="VIP">VIP</option>
                    </select>
                  </div>
                </div>

                {/* Customer List */}
                {loading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary mb-3" role="status">
                      <span className="visually-hidden">Cargando...</span>
                    </div>
                    <p className="text-muted">Cargando clientes…</p>
                  </div>
                ) : error ? (
                  <div className="alert alert-warning" role="alert">
                    {error}
                  </div>
                ) : filteredClientes.length === 0 ? (
                  <div className="text-center py-5">
                    <i className="bi bi-people fs-1 text-muted mb-3 d-block"></i>
                    <h5 className="text-muted">No hay clientes registrados</h5>
                    <p className="text-muted">Los clientes aparecerán aquí cuando realicen pedidos</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr>
                          <th>Cliente</th>
                          <th>Teléfono</th>
                          <th className="text-end">Pedidos</th>
                          <th className="text-end">Total gastado</th>
                          <th className="text-center">VIP</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredClientes.map((cliente) => (
                          <tr key={cliente.clienteId}>
                            <td>
                              <div className="d-flex flex-column">
                                <span className="fw-semibold">
                                  {cliente.nombre} {cliente.apellidos || ''}
                                </span>
                              </div>
                            </td>
                            <td>{cliente.telefono || '-'}</td>
                            <td className="text-end">{cliente.totalPedidos ?? 0}</td>
                            <td className="text-end">
                              {cliente.totalGastado != null
                                ? new Intl.NumberFormat('es-ES', {
                                    style: 'currency',
                                    currency: 'EUR',
                                  }).format(cliente.totalGastado)
                                : '€0,00'}
                            </td>
                            <td className="text-center">
                              <div className="form-check form-switch d-inline-flex align-items-center">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  role="switch"
                                  checked={!!cliente.vip}
                                  onChange={() => handleToggleVip(cliente.clienteId, !!cliente.vip)}
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

