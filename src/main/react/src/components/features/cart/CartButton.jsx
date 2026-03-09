// Botón de carrito con contador y panel deslizante
import { useState } from 'react';
import { useCliente } from '../../../context/ClienteContext';
import { useNavigate } from 'react-router-dom';

export default function CartButton() {
  const { carritoItems, getCarritoItemCount, removeFromCarrito, updateCarritoQuantity, clearCarrito } = useCliente();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const itemCount = getCarritoItemCount();

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleCheckout = () => {
    if (!carritoItems.length) return;
    handleClose();
    navigate('/checkout');
  };

  return (
    <>
      {/* Cart Button */}
      <button
        className="btn btn-link text-white text-decoration-none position-relative me-3"
        onClick={handleToggle}
        aria-label="Carrito de compras"
        style={{ padding: '0.5rem' }}
      >
        <i className="bi bi-cart3 fs-5"></i>
        {itemCount > 0 && (
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
            style={{ fontSize: '0.65rem' }}
          >
            {itemCount > 99 ? '99+' : itemCount}
          </span>
        )}
      </button>

      {/* Slide-in Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="position-fixed top-0 start-0 w-100 h-100"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 1040,
              cursor: 'pointer'
            }}
            onClick={handleClose}
          />
          
          {/* Panel */}
          <div
            className="position-fixed top-0 end-0 h-100 bg-white shadow-lg"
            style={{
              width: '400px',
              maxWidth: '90vw',
              zIndex: 1050,
              transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
              transition: 'transform 0.3s ease-in-out',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
              <h5 className="mb-0 fw-bold">Carrito</h5>
              <button
                className="btn btn-link text-dark p-0"
                onClick={handleClose}
                aria-label="Cerrar carrito"
              >
                <i className="bi bi-x-lg fs-4"></i>
              </button>
            </div>

            {/* Items List */}
            <div className="flex-grow-1 overflow-y-auto p-3">
              {carritoItems.length === 0 ? (
                <div className="text-center text-muted py-5">
                  <i className="bi bi-cart-x fs-1 d-block mb-3"></i>
                  <p>Tu carrito está vacío</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {carritoItems.map((item, index) => {
                    const itemKey =
                      item.id ||
                      item.productoId ||
                      item.codigo ||
                      item.code ||
                      item.barcode ||
                      item.__cartId ||
                      index;
                    return (
                      <div
                        key={itemKey}
                        className="d-flex align-items-center gap-3 p-2 border rounded"
                      >
                      {(item.image || item.image_small_url || item.urlImagen) && (
                        <img
                          src={item.image || item.image_small_url || item.urlImagen}
                          alt={item.title || item.product_name || item.titulo || 'Producto'}
                          style={{
                            width: '60px',
                            height: '60px',
                            objectFit: 'cover',
                            borderRadius: '8px'
                          }}
                        />
                      )}
                      <div className="flex-grow-1">
                        <h6 className="mb-1" style={{ fontSize: '0.9rem' }}>
                          {item.title || item.product_name || item.titulo || 'Producto'}
                        </h6>
                        {(item.price || item.precio) !== undefined && (
                          <p className="text-muted mb-0" style={{ fontSize: '0.8rem' }}>
                            €{typeof (item.price || item.precio) === 'number' 
                              ? (item.price || item.precio).toFixed(2) 
                              : (item.price || item.precio)}
                          </p>
                        )}
                        <div className="d-flex align-items-center gap-2">
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => updateCarritoQuantity(item, (item.quantity || 1) - 1)}
                          >
                            <i className="bi bi-dash"></i>
                          </button>
                          <span className="fw-semibold">{item.quantity || 1}</span>
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => updateCarritoQuantity(item, (item.quantity || 1) + 1)}
                          >
                            <i className="bi bi-plus"></i>
                          </button>
                        </div>
                      </div>
                      <button
                        className="btn btn-link text-danger p-0"
                        onClick={() => removeFromCarrito(item)}
                        aria-label="Eliminar"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {carritoItems.length > 0 && (
              <div className="border-top p-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="fw-bold">Total:</span>
                  <span className="fw-bold fs-5">
                    €{carritoItems.reduce((total, item) => {
                      const price = item.price || item.precio || 0;
                      const quantity = item.quantity || 1;
                      return total + (typeof price === 'number' ? price : parseFloat(price) || 0) * quantity;
                    }, 0).toFixed(2)}
                  </span>
                </div>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-outline-secondary flex-grow-1"
                    onClick={clearCarrito}
                  >
                    Vaciar Carrito
                  </button>
                  <button
                    className="btn btn-primary flex-grow-1"
                    disabled={carritoItems.length === 0}
                    onClick={handleCheckout}
                  >
                    Finalizar Compra
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

