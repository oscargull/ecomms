// Vista de gestión de negocios
import { useEffect, useState, useRef, useCallback } from 'react';
import BusinessCard from './business/BusinessCard';
import BusinessApproval from './business/BusinessApproval';
import { adminService } from '../../../services/api/adminService';
import { negocioService } from '../../../services/api/negocioService';
import { useToast } from '../../../context/ToastContext';

export default function AdminNegocios() {
  const [businesses, setBusinesses] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // all, pending
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [messageModal, setMessageModal] = useState({ open: false, negocio: null, text: '' });
  const [commissionModal, setCommissionModal] = useState({ open: false, negocio: null, value: '' });
  const { success: showSuccessToast, error: showErrorToast } = useToast();
  
  // Estado de paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Ref para almacenar el intervalo y evitar recreaciones innecesarias
  const refreshIntervalRef = useRef(null);

  // Función para refrescar solo los pendientes sin recargar todo (memoizada para evitar recreaciones)
  const refreshPendientes = useCallback(async () => {
    try {
      const resPendientes = await negocioService.getPendientes();
      // El backend ya devuelve AdminNegocioPendienteDTO, usar directamente
      const pendientes = Array.isArray(resPendientes?.data) ? resPendientes.data : resPendientes;
      setPendingApprovals(pendientes || []);
    } catch (err) {
      console.error('Error refrescando pendientes:', err);
    }
  }, []); // Sin dependencias ya que solo usa setPendingApprovals y negocioService

  // Cargar datos iniciales solo una vez al montar el componente
  useEffect(() => {
    loadData();
    
    // Limpiar intervalo si existe
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, []); // Solo ejecutar al montar

  // Cargar datos cuando cambie la paginación (solo negocios, no pendientes)
  useEffect(() => {
    loadNegociosOnly();
  }, [currentPage, itemsPerPage]); // Recargar solo negocios cuando cambien los parámetros de paginación

  // Configurar intervalo de refresco de pendientes solo cuando el tab de pendientes esté activo
  useEffect(() => {
    // Limpiar intervalo anterior si existe
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
      refreshIntervalRef.current = null;
    }

    // Solo crear intervalo si el tab de pendientes está activo
    if (activeTab === 'pending') {
      // Actualizar pendientes cada 60 segundos (aumentado de 30 para reducir carga del servidor)
      refreshIntervalRef.current = setInterval(() => {
        refreshPendientes();
      }, 60000); // 60 segundos en lugar de 30
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
    };
  }, [activeTab, refreshPendientes]); // Depende de activeTab y refreshPendientes

  // Cargar todos los datos iniciales (negocios, pendientes y config)
  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Obtener negocios con paginación, pendientes y config
      const [resNegocios, resPendientes, resConfig] = await Promise.all([
        adminService.getNegociosResumen({ page: currentPage, size: itemsPerPage }),
        negocioService.getPendientes(),
        adminService.getNegocioConfig(),
      ]);

      // Manejar respuesta paginada de negocios
      if (resNegocios?.data && Array.isArray(resNegocios.data)) {
        // Respuesta paginada del backend
        setBusinesses(resNegocios.data || []);
        setTotalPages(resNegocios.totalPages || 1);
        setTotalItems(resNegocios.totalItems || 0);
      } else if (Array.isArray(resNegocios)) {
        // Fallback: respuesta sin paginación (compatibilidad hacia atrás)
        setBusinesses(resNegocios || []);
        setTotalPages(1);
        setTotalItems(resNegocios?.length || 0);
      } else {
        setBusinesses([]);
        setTotalPages(1);
        setTotalItems(0);
      }

      // El backend ya devuelve AdminNegocioPendienteDTO, usar directamente
      const pendientes = Array.isArray(resPendientes?.data) ? resPendientes.data : resPendientes;
      setPendingApprovals(pendientes || []);
      setConfig(resConfig?.data || resConfig || null);
    } catch (err) {
      console.error('Error cargando negocios admin:', err);
      setError('No se pudieron cargar los negocios. Inténtalo de nuevo más tarde.');
    } finally {
      setLoading(false);
    }
  };

  // Cargar solo negocios (sin pendientes) cuando cambie la paginación
  const loadNegociosOnly = async () => {
    setLoading(true);
    setError(null);
    try {
      // Solo obtener negocios con paginación y config (no pendientes)
      const [resNegocios, resConfig] = await Promise.all([
        adminService.getNegociosResumen({ page: currentPage, size: itemsPerPage }),
        adminService.getNegocioConfig(),
      ]);

      // Manejar respuesta paginada
      if (resNegocios?.data && Array.isArray(resNegocios.data)) {
        // Respuesta paginada del backend
        setBusinesses(resNegocios.data || []);
        setTotalPages(resNegocios.totalPages || 1);
        setTotalItems(resNegocios.totalItems || 0);
      } else if (Array.isArray(resNegocios)) {
        // Fallback: respuesta sin paginación (compatibilidad hacia atrás)
        setBusinesses(resNegocios || []);
        setTotalPages(1);
        setTotalItems(resNegocios?.length || 0);
      } else {
        setBusinesses([]);
        setTotalPages(1);
        setTotalItems(0);
      }

      setConfig(resConfig?.data || resConfig || null);
    } catch (err) {
      console.error('Error cargando negocios admin:', err);
      setError('No se pudieron cargar los negocios. Inténtalo de nuevo más tarde.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenMessage = (negocio) => {
    setMessageModal({ open: true, negocio, text: '' });
  };

  const handleSendMessage = async () => {
    if (!messageModal.negocio) return;
    try {
      await adminService.sendNegocioMessage(messageModal.negocio.negocioId, {
        message: messageModal.text,
      });
      setMessageModal({ open: false, negocio: null, text: '' });
    } catch (err) {
      console.error('Error enviando mensaje a negocio:', err);
    }
  };

  const handleOpenCommission = (negocio) => {
    const current =
      negocio.commissionPercent != null
        ? negocio.commissionPercent
        : config?.baseCommissionPercent ?? 5.0;
    setCommissionModal({
      open: true,
      negocio,
      value: current.toString(),
    });
  };

  const handleSaveCommission = async () => {
    const { negocio, value } = commissionModal;
    if (!negocio) return;
    const parsed = Number.parseFloat(value);
    if (Number.isNaN(parsed)) {
      alert('Introduce un porcentaje válido');
      return;
    }
    try {
      await adminService.updateNegocioCommission(negocio.negocioId, parsed);
      setCommissionModal({ open: false, negocio: null, value: '' });
      // Recargar datos manteniendo la página actual
      await loadData();
    } catch (err) {
      console.error('Error actualizando comisión de negocio:', err);
    }
  };

  const handleSetCommissionPending = (negocioPendiente) => {
    // Reutilizamos el mismo modal pero usando el DTO de pendientes
    const current = negocioPendiente.commissionPercent ?? config?.baseCommissionPercent ?? 5.0;
    setCommissionModal({
      open: true,
      negocio: { negocioId: negocioPendiente.negocioId, nombre: negocioPendiente.nombre },
      value: current.toString(),
    });
  };

  const handleApprovePending = async (negocioPendiente, approved) => {
    try {
      if (approved) {
        await adminService.approveNegocioPendiente(negocioPendiente.negocioId);
        console.log('Negocio aprobado correctamente:', negocioPendiente.nombre);
        showSuccessToast?.(`Negocio ${negocioPendiente.nombre} aprobado`, 3500);
      } else {
        await adminService.rejectNegocioPendiente(negocioPendiente.negocioId);
      }
      // Refrescar datos completos (incluye pendientes)
      await loadData();
    } catch (err) {
      // Comentario en español: si falla la aprobación/rechazo mostramos una traza en consola para depurar.
      console.error('Error resolviendo negocio pendiente:', err);
      showErrorToast?.('No se pudo actualizar el estado del negocio', 3500);
    }
  };

  const handleConfigChange = (event) => {
    const { name, value } = event.target;
    setConfig((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveConfig = async () => {
    try {
      const payload = {
        ...config,
        baseCommissionPercent: Number.parseFloat(config.baseCommissionPercent),
        plusPricePerMinute: Number.parseFloat(config.plusPricePerMinute),
      };
      const res = await adminService.updateNegocioConfig(payload);
      setConfig(res?.data || res);
    } catch (err) {
      console.error('Error guardando configuración de plataforma:', err);
    }
  };

  return (
    <div className="admin-view">
      <div className="view-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <h1>Gestión de Negocios</h1>
          <p className="text-muted mb-0">Aprobar, editar y administrar tiendas</p>
        </div>
        {config && (
          <div className="d-flex flex-column align-items-end small text-muted">
            <span>
              Comisión base:{' '}
              <strong>{Number(config.baseCommissionPercent ?? 0).toFixed(1)}%</strong>
            </span>
            <span>
              Ingreso Plus/min:{' '}
              <strong>{Number(config.plusPricePerMinute ?? 0).toFixed(4)} €</strong>
            </span>
          </div>
        )}
      </div>

      {error && (
        <div className="alert alert-danger my-3" role="alert">
          {error}
        </div>
      )}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">Configuración de comisión base</h5>
          {config ? (
            <div className="row g-3 align-items-end">
              <div className="col-md-3">
                <label className="form-label">Comisión base (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  className="form-control"
                  name="baseCommissionPercent"
                  value={config.baseCommissionPercent ?? ''}
                  onChange={handleConfigChange}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Ingreso Plus por minuto (€)</label>
                <input
                  type="number"
                  step="0.0001"
                  min="0"
                  className="form-control"
                  name="plusPricePerMinute"
                  value={config.plusPricePerMinute ?? ''}
                  onChange={handleConfigChange}
                />
              </div>
              <div className="col-md-3">
                <button type="button" className="btn btn-primary" onClick={handleSaveConfig}>
                  <i className="bi bi-save me-2"></i>
                  Guardar configuración
                </button>
              </div>
            </div>
          ) : (
            <p className="text-muted mb-0">Cargando configuración…</p>
          )}
        </div>
      </div>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            Todos ({totalItems > 0 ? totalItems : businesses.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            Pendientes ({pendingApprovals.length})
            {pendingApprovals.length > 0 && (
              <span className="badge bg-danger ms-2">{pendingApprovals.length}</span>
            )}
          </button>
        </li>
      </ul>

      {loading && <p className="text-muted">Cargando negocios…</p>}

      {!loading && activeTab === 'all' && (
        <>
          <div className="row g-4 mb-4">
            {businesses.map((b) => (
              <div key={b.negocioId} className="col-md-6 col-lg-4">
                <BusinessCard
                  business={b}
                  onSendMessage={() => handleOpenMessage(b)}
                  onSetCommission={() => handleOpenCommission(b)}
                />
              </div>
            ))}
          </div>

          {/* Controles de paginación */}
          {totalPages > 1 && (
            <nav aria-label="Paginación de negocios">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div className="d-flex align-items-center gap-2">
                  <label htmlFor="itemsPerPage" className="form-label mb-0 small text-muted">
                    Elementos por página:
                  </label>
                  <select
                    id="itemsPerPage"
                    className="form-select form-select-sm"
                    style={{ width: 'auto' }}
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number.parseInt(e.target.value, 10));
                      setCurrentPage(1); // Resetear a la primera página al cambiar el tamaño
                    }}
                  >
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted small">
                    Mostrando {businesses.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} -{' '}
                    {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} negocios
                  </span>
                </div>

                <ul className="pagination mb-0">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      aria-label="Página anterior"
                    >
                      <i className="bi bi-chevron-left"></i>
                    </button>
                  </li>

                  {/* Mostrar números de página */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <li
                        key={pageNum}
                        className={`page-item ${currentPage === pageNum ? 'active' : ''}`}
                      >
                        <button
                          className="page-link"
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </button>
                      </li>
                    );
                  })}

                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      aria-label="Página siguiente"
                    >
                      <i className="bi bi-chevron-right"></i>
                    </button>
                  </li>
                </ul>
              </div>
            </nav>
          )}
        </>
      )}

      {!loading && activeTab === 'pending' && (
        <BusinessApproval
          approvals={pendingApprovals}
          onApprove={handleApprovePending}
          onSetCommission={handleSetCommissionPending}
        />
      )}

      {/* Modal mensaje n8n (placeholder) */}
      {messageModal.open && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Enviar mensaje a {messageModal.negocio?.nombre || 'Negocio'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setMessageModal({ open: false, negocio: null, text: '' })}
                ></button>
              </div>
              <div className="modal-body">
                <p className="text-muted small">
                  Este mensaje se enviará a través de un workflow de n8n (TODO: integrar webhook real).
                </p>
                <textarea
                  className="form-control"
                  rows="4"
                  value={messageModal.text}
                  onChange={(e) =>
                    setMessageModal((prev) => ({ ...prev, text: e.target.value }))
                  }
                  placeholder="Escribe el mensaje que quieres enviar a la tienda…"
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setMessageModal({ open: false, negocio: null, text: '' })}
                >
                  Cancelar
                </button>
                <button type="button" className="btn btn-primary" onClick={handleSendMessage}>
                  Enviar (placeholder)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal comisión negocio */}
      {commissionModal.open && (
        <div className="modal fade show d-block" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Configurar comisión - {commissionModal.negocio?.nombre || 'Negocio'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setCommissionModal({ open: false, negocio: null, value: '' })}
                ></button>
              </div>
              <div className="modal-body">
                <label className="form-label">Comisión específica (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  className="form-control"
                  value={commissionModal.value}
                  onChange={(e) =>
                    setCommissionModal((prev) => ({ ...prev, value: e.target.value }))
                  }
                />
                <small className="text-muted d-block mt-2">
                  Deja la comisión vacía o pon 0 para usar solo la comisión base de plataforma.
                </small>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCommissionModal({ open: false, negocio: null, value: '' })}
                >
                  Cancelar
                </button>
                <button type="button" className="btn btn-primary" onClick={handleSaveCommission}>
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

