import { useState } from 'react';
import metamaskService from '../../services/metamask';

/**
 * Componente para gestionar pagos con MetaMask
 * TODO: Implementar flujo completo de pago con MetaMask
 */
export default function MetaMaskPayment({ amountEth, productId, userId, onCompleted, disabled }) {
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('0');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    // TODO Implementar conexión con MetaMask
    setError('Funcionalidad de MetaMask no implementada');
  };

  const handlePay = async () => {
    // flujo de pago 
    setError('Funcionalidad de pago no implementada');
  };

  return (
    <div className="border rounded p-3 mt-2">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div>
          <strong>Pago con MetaMask</strong>
          <div className="text-muted small">
            Pagarás aproximadamente {amountEth} ETH a la dirección del comercio.
          </div>
        </div>
        {!isConnected ? (
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={handleConnect}
            disabled={disabled || loading}
          >
            Conectar MetaMask
          </button>
        ) : (
          <div className="text-end small">
            <div className="text-truncate" style={{ maxWidth: 180 }}>
              Cuenta: {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'No conectada'}
            </div>
            <div>Balance: {Number.parseFloat(balance || '0').toFixed(4)} ETH</div>
          </div>
        )}
      </div>

      <button
        type="button"
        className="btn btn-warning w-100"
        onClick={handlePay}
        disabled={disabled || loading}
      >
        {loading ? 'Procesando...' : `Pagar ${amountEth} ETH con MetaMask`}
      </button>

      {/* TODO QR para pago */}
      {/* TODO Mostrar direccion de billetera */}

      {error && (
        <div className="mt-2 small text-danger">
          {error}
        </div>
      )}
    </div>
  );
}
