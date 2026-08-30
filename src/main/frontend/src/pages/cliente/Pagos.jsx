import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';

const WALLET_KEY = 'locallyapp.paymentWallets';

const defaultWallets = [
  {
    id: 'crypto',
    label: 'Crypto (MetaMask)',
    description: 'Configura tu wallet MetaMask para pagar en ETH desde el checkout.',
    connected: false,
    icon: 'bi-currency-bitcoin'
  }
];

function Pagos() {
  const { isAuthenticated, userRole, logout, loading: authLoading } = useAuth();
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [wallets, setWallets] = useState([]);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const loadPersisted = () => {
      try {
        const storedWallets = JSON.parse(localStorage.getItem(WALLET_KEY)) || defaultWallets;
        setWallets(storedWallets);
      } catch (err) {
        console.warn('No se pudieron cargar los wallets guardados, usando demo:', err);
        setWallets(defaultWallets);
      }
    };
    loadPersisted();
  }, []);

  useEffect(() => {
    localStorage.setItem(WALLET_KEY, JSON.stringify(wallets));
  }, [wallets]);

  const handleToggleWallet = (id) => {
    setWallets((prev) =>
      prev.map((wallet) =>
        wallet.id === id ? { ...wallet, connected: !wallet.connected } : wallet
      )
    );
    setFeedback({ 
      type: 'info', 
      message: 'Funcionalidad de conexión con MetaMask pendiente de implementar.' 
    });
  };

  // espera a que la verificación de autenticación se complete
  if (authLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || userRole !== 'CUSTOMER') {
    return null;
  }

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
          <div className="bg-white border-bottom p-3 d-flex align-items-center justify-content-between" style={{ flexShrink: 0 }}>
            <div>
              <h2 className="h4 mb-1">
                <i className="bi bi-currency-bitcoin me-2 text-primary"></i>
                Métodos de pago
              </h2>
              <p className="text-muted mb-0">Configura tu wallet MetaMask para realizar pagos con criptomonedas.</p>
            </div>
            <button
              className="btn btn-outline-secondary d-lg-none"
              onClick={() => setSidePanelOpen(!sidePanelOpen)}
            >
              <i className={`bi bi-${sidePanelOpen ? 'chevron-left' : 'list'}`}></i>
            </button>
          </div>

          <div className="flex-grow-1 overflow-auto p-4" style={{ backgroundColor: '#F9FAFB' }}>
            {feedback && (
              <div className={`alert alert-${feedback.type} alert-dismissible fade show`} role="alert">
                {feedback.message}
                <button type="button" className="btn-close" onClick={() => setFeedback(null)} aria-label="Close"></button>
              </div>
            )}

            <div className="row g-4">
              <div className="col-xl-8">
                <div className="card shadow-sm border-0">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">Wallet digital</h5>
                      <small className="text-muted">Conecta tu wallet MetaMask para pagar en ETH.</small>
                    </div>
                    <div className="row g-3">
                      {wallets.map((wallet) => (
                        <div key={wallet.id} className="col-md-6">
                          <div className="border rounded p-3 h-100 d-flex flex-column">
                            <div className="d-flex align-items-center mb-2">
                              <i className={`bi ${wallet.icon} me-2`}></i>
                              <strong>{wallet.label}</strong>
                            </div>
                            <p className="text-muted small flex-grow-1">{wallet.description}</p>
                            <button
                              className={`btn btn-sm ${wallet.connected ? 'btn-outline-danger' : 'btn-outline-primary'}`}
                              onClick={() => handleToggleWallet(wallet.id)}
                            >
                              {wallet.connected ? 'Desconectar' : 'Conectar'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-xl-4">
                <div className="card shadow-sm border-0">
                  <div className="card-body">
                    <h6 className="text-muted text-uppercase mb-3">Información</h6>
                    <ul className="mb-0 text-muted small">
                      <li>Los pagos se realizan directamente desde tu wallet MetaMask.</li>
                      <li>Las transacciones se procesan en la blockchain de Ethereum.</li>
                      <li>TODO: Implementar conexión real con MetaMask.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Pagos;
