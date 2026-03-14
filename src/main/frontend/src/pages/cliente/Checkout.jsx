import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout';
import { useCliente } from '../../context/ClienteContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { compraService } from '../../services/api/compraService';
import { productService } from '../../services/api/productService';
import { deriveProductKey, resolveProductCode, storePreferences } from '../../utils/storePreferences';
import MetaMaskPayment from '../../components/payments/MetaMaskPayment';

const formatCurrency = (value) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value);

const getProductTitle = (product) =>
  product.titulo || product.product_name || product.title || 'Producto';

const getProductPrice = (product) => {
  const raw = product.precio ?? product.price ?? 0;
  if (typeof raw === 'number') return raw;
  const parsed = parseFloat(raw);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const parseProductId = (item) => {
  const candidate = item.productoId ?? item.producto_id ?? item.id;
  if (candidate === undefined || candidate === null || candidate === '') return null;
  const parsed = Number(candidate);
  return Number.isNaN(parsed) ? null : parsed;
};

const getProductKey = (item) => deriveProductKey(item);

const getProductCodeForItem = (item) => resolveProductCode(item);

const mapCartItemToPayload = (item, storeSelection) => {
  const price = getProductPrice(item);
  return {
    productoId: parseProductId(item),
    codigo: item.codigo || item.code || item.barcode || null,
    titulo: getProductTitle(item),
    descripcion: item.descripcion || item.description || item.ingredients_text || '',
    categoria: item.categoria || item.category || '',
    urlImagen: item.urlImagen || item.image_url || item.image_small_url || item.image || null,
    marca: item.marca || item.brands || '',
    cantidad: item.quantity || 1,
    precioUnitario: Number(price.toFixed(2)),
    negocioId:
      storeSelection?.negocioId !== undefined && storeSelection?.negocioId !== null
        ? Number(storeSelection.negocioId)
        : null,
  };
};

const getSavedMethodValue = (method) =>
  `card:${method.brand || 'CARD'}:****${method.last4 || '0000'}`;

const BUILT_IN_PAYMENT_OPTIONS = ['crypto'];

export default function Checkout() {
  const { carritoItems, clearCarrito, myCliente } = useCliente();
  const { isAuthenticated, userRole, logout, loading: authLoading, user } = useAuth();
  const { success: showToastSuccess } = useToast();
  const authStatus = isAuthenticated;
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'España',
    notes: '',
    paymentMethod: '',
  });

  const [selectedStores, setSelectedStores] = useState(() => storePreferences.getAll());
  const [storeOptions, setStoreOptions] = useState({});
  const [storeStatus, setStoreStatus] = useState({});
  const [storesLoading, setStoresLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [lastCryptoPayment, setLastCryptoPayment] = useState(null);

  const subtotal = useMemo(() => {
    return carritoItems.reduce((total, item) => {
      const lineTotal = getProductPrice(item) * (item.quantity || 1);
      return total + lineTotal;
    }, 0);
  }, [carritoItems]);

  const [shippingCost, setShippingCost] = useState(0);
  const total = subtotal + shippingCost;
  const isCompleted = Boolean(success);
  // Comentario en español: asumimos un tipo de cambio fijo de demostración para convertir EUR -> ETH.
  const ETH_RATE_EUR = 2000; // 1 ETH ~= 2000 EUR (demo, no real)
  const totalInEth = total > 0 ? (total / ETH_RATE_EUR).toFixed(4) : '0.0000';

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      fullName: user?.nombre || prev.fullName,
      email: user?.email || prev.email,
    }));
  }, [user]);

  // Comentario en español: el único método de pago disponible ahora es crypto/MetaMask.
  useEffect(() => {
    setForm((prev) => ({ ...prev, paymentMethod: 'crypto' }));
  }, []);

  // rellena campos de dirección desde la localización guardada del cliente
  useEffect(() => {
    console.log('Checkout - myCliente:', myCliente);
    console.log('Checkout - myCliente?.localizacion:', myCliente?.localizacion);
    
    if (myCliente?.localizacion) {
      const loc = myCliente.localizacion;
      console.log('Checkout - Location data:', {
        direccionCompleta: loc.direccionCompleta,
        direccion: loc.direccion,
        ciudad: loc.ciudad,
        codigoPostal: loc.codigoPostal,
        pais: loc.pais
      });
      
      setForm((prev) => {
        const newForm = {
          ...prev,
          // Use direccionCompleta for the main address field
          address: loc.direccionCompleta || loc.direccion || prev.address,
          city: loc.ciudad || prev.city,
          postalCode: loc.codigoPostal || prev.postalCode,
          country: loc.pais || prev.country || 'España',
        };
        console.log('Checkout - Updated form with address:', newForm);
        return newForm;
      });
    } else {
      console.log('Checkout - No location data available in myCliente');
    }
  }, [myCliente]);

  useEffect(() => {
    if (!authLoading && !authStatus) {
      navigate('/');
    }
  }, [authLoading, authStatus, navigate]);

  useEffect(() => {
    const keys = carritoItems.map((item) => getProductKey(item)).filter(Boolean);
    if (keys.length === 0) {
      setSelectedStores({});
      return;
    }
    setSelectedStores((prev) => {
      const next = {};
      keys.forEach((key) => {
        if (prev[key]) {
          next[key] = prev[key];
        } else {
          const stored = storePreferences.get(key);
          if (stored) {
            next[key] = stored;
          }
        }
      });
      return next;
    });
  }, [carritoItems]);

  useEffect(() => {
    let active = true;
    const uniqueItems = new Map();
    carritoItems.forEach((item) => {
      const key = getProductKey(item);
      if (!key || uniqueItems.has(key)) return;
      uniqueItems.set(key, {
        code: getProductCodeForItem(item),
      });
    });

    if (uniqueItems.size === 0) {
      setStoreOptions({});
      setStoreStatus({});
      setStoresLoading(false);
      return;
    }

    setStoresLoading(true);
    const fetchOptions = async () => {
      const results = await Promise.all(
        Array.from(uniqueItems.entries()).map(async ([key, value]) => {
          if (!value.code) {
            return { key, data: [], error: 'Producto sin código disponible.' };
          }
          try {
            const response = await productService.fetchTiendasDisponibles(value.code);
            const data = Array.isArray(response) ? response : response?.data || [];
            return { key, data, error: data.length ? null : 'Sin tiendas con stock.' };
          } catch (err) {
            return {
              key,
              data: [],
              error: err?.message || 'No se pudieron cargar las tiendas.',
            };
          }
        })
      );

      if (!active) return;

      const nextOptions = {};
      const nextStatus = {};
      results.forEach(({ key, data, error }) => {
        nextOptions[key] = data;
        nextStatus[key] = { error };
      });
      setStoreOptions(nextOptions);
      setStoreStatus(nextStatus);
      setSelectedStores((prev) => {
        const next = { ...prev };
        Object.entries(nextOptions).forEach(([key, data]) => {
          const current = next[key];
          if (current && !data.some((option) => Number(option.negocioId) === Number(current.negocioId))) {
            delete next[key];
            storePreferences.remove(key);
          } else if (!current) {
            const stored = storePreferences.get(key);
            if (stored && data.some((option) => Number(option.negocioId) === Number(stored.negocioId))) {
              next[key] = stored;
            }
          }
        });
        return next;
      });
      setStoresLoading(false);
    };

    fetchOptions();

    return () => {
      active = false;
    };
  }, [carritoItems]);


  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleStoreSelectionChange = (productKey, negocioId) => {
    if (!productKey) return;
    if (!negocioId) {
      setSelectedStores((prev) => {
        const next = { ...prev };
        if (next[productKey]) {
          delete next[productKey];
          storePreferences.remove(productKey);
        }
        return next;
      });
      return;
    }
    const options = storeOptions[productKey] || [];
    const selectedOption = options.find(
      (option) => String(option.negocioId) === String(negocioId)
    );
    if (!selectedOption) return;
    const preference = {
      negocioId: selectedOption.negocioId,
      nombreNegocio: selectedOption.nombreNegocio,
      precioVenta: selectedOption.precioVenta ?? null,
      ciudad: selectedOption.ciudad ?? null
    };
    setSelectedStores((prev) => ({ ...prev, [productKey]: preference }));
    storePreferences.set(productKey, preference);
  };

  const handlePaymentSelection = (value) => {
    if (!value) return;
    setForm((prev) => ({ ...prev, paymentMethod: value }));
  };

  const deliveryAddress = [form.address, form.city, form.postalCode, form.country]
    .filter(Boolean)
    .join(', ');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isCompleted) return;
    if (!carritoItems.length) {
      setError('Tu carrito está vacío.');
      return;
    }

    const pendingSelection = carritoItems.some((item) => {
      const key = getProductKey(item);
      const selection = key ? selectedStores[key] : null;
      return !(selection && selection.negocioId);
    });

    if (pendingSelection) {
      setError('Asigna una tienda para cada producto antes de continuar.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        direccionEntrega: deliveryAddress || form.address || 'Sin dirección especificada',
        notas: form.notes,
        metodoPago: form.paymentMethod,
        contacto: {
          nombre: form.fullName,
          email: form.email,
          telefono: form.phone,
        },
        items: carritoItems.map((item) => {
          const key = getProductKey(item);
          const selection = key ? selectedStores[key] : null;
          return mapCartItemToPayload(item, selection);
        }),
      };
      
      console.log('Checkout payload:', payload); // Debug log

      const response = await compraService.checkout(payload);
      setSuccess(response);

      const deliveryCostFromBackend =
        typeof response?.deliveryCost === 'number'
          ? response.deliveryCost
          : typeof response?.deliveryCost === 'string'
            ? Number.parseFloat(response.deliveryCost)
            : 0;
      if (!Number.isNaN(deliveryCostFromBackend)) {
        setShippingCost(deliveryCostFromBackend);
      }
      clearCarrito();
      
      // guarda compraId en localStorage para seguimiento de entrega
      const compraId = response?.compraId || response?.data?.compraId;
      if (compraId) {
        localStorage.setItem('lastCompraId', compraId.toString());
        console.log('Saved compraId to localStorage:', compraId);
      }
      
      // Mostrar toast de éxito con información de factura
      const facturaNumero = response?.facturaNumero || response?.factura?.numero;
      let toastMessage = `¡Pedido confirmado! Código #${compraId}`;
      if (facturaNumero) {
        toastMessage += `. Factura ${facturaNumero}`;
      }
      toastMessage += '. Te avisaremos cuando la tienda lo procese.';
      showToastSuccess(toastMessage, 5000);
      
      // Redirect to home after successful checkout
      setTimeout(() => {
        navigate('/home');
      }, 2000);
    } catch (checkoutError) {
      setError(checkoutError?.message || 'No se pudo completar la compra. Inténtalo nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout
      isAuthenticated={authStatus}
      userRole={userRole}
      onLogout={logout}
    >
      <div className="container py-5">
        <div className="mb-4">
          <h1 className="fw-bold">Finalizar compra</h1>
          <p className="text-muted mb-0">
            Revisa tus datos y confirma el pedido. Al completar la compra, avisaremos a la tienda seleccionada.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <div className="row g-4">
          <div className="col-lg-7">
            <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
              <div className="card shadow-sm border-0">
                <div className="card-body">
                  <h5 className="card-title mb-3">Contacto</h5>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Nombre completo</label>
                      <input
                        type="text"
                        className="form-control"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder="Nombre y apellidos"
                        disabled={isCompleted}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Correo electrónico</label>
                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="tu@email.com"
                        disabled={isCompleted}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Teléfono</label>
                      <input
                        type="tel"
                        className="form-control"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+34 600 000 000"
                        disabled={isCompleted}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card shadow-sm border-0">
                <div className="card-body">
                  <h5 className="card-title mb-3">Entrega</h5>
                  
                  {/* Display saved address if available */}
                  {(() => {
                    console.log('Checkout - Rendering address display, myCliente:', myCliente);
                    console.log('Checkout - myCliente?.localizacion:', myCliente?.localizacion);
                    console.log('Checkout - direccionCompleta:', myCliente?.localizacion?.direccionCompleta);
                    console.log('Checkout - direccion:', myCliente?.localizacion?.direccion);
                    
                    const hasAddress = myCliente?.localizacion?.direccionCompleta || myCliente?.localizacion?.direccion;
                    console.log('Checkout - hasAddress:', hasAddress);
                    
                    if (hasAddress) {
                      return (
                        <div className="alert alert-info mb-3" role="alert">
                          <div className="d-flex align-items-start">
                            <i className="bi bi-geo-alt-fill me-2 mt-1"></i>
                            <div className="flex-grow-1">
                              <strong>Dirección guardada:</strong>
                              <div className="mt-1">
                                {myCliente.localizacion.direccionCompleta || myCliente.localizacion.direccion}
                                {myCliente.localizacion.ciudad && (
                                  <span className="text-muted">
                                    {myCliente.localizacion.ciudad}
                                    {myCliente.localizacion.codigoPostal && `, ${myCliente.localizacion.codigoPostal}`}
                                  </span>
                                )}
                              </div>
                              <small className="text-muted d-block mt-1">
                                Esta dirección se ha prellenado automáticamente. Puedes modificarla si lo deseas.
                              </small>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label">Dirección</label>
                      <input
                        type="text"
                        className="form-control"
                        name="address"
                        value={form.address}
                        onChange={handleChange}
                        placeholder="Calle y número"
                        disabled={isCompleted}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Ciudad</label>
                      <input
                        type="text"
                        className="form-control"
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        placeholder="Ciudad"
                        disabled={isCompleted}
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Código Postal</label>
                      <input
                        type="text"
                        className="form-control"
                        name="postalCode"
                        value={form.postalCode}
                        onChange={handleChange}
                        placeholder="CP"
                        disabled={isCompleted}
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">País</label>
                      <input
                        type="text"
                        className="form-control"
                        name="country"
                        value={form.country}
                        onChange={handleChange}
                        disabled={isCompleted}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="card shadow-sm border-0">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="card-title mb-0">Tiendas por producto</h5>
                    {storesLoading && <span className="text-muted small">Cargando...</span>}
                  </div>
                  {carritoItems.length === 0 && (
                    <p className="text-muted mb-0">Añade productos al carrito para elegir tiendas.</p>
                  )}
                  {carritoItems.length > 0 && (
                    <div className="d-flex flex-column gap-3">
                      {carritoItems.map((item, index) => {
                        const productKey = getProductKey(item);
                        const stableKey = productKey || `producto-${index}`;
                        const options = productKey ? storeOptions[productKey] || [] : [];
                        const selection = productKey ? selectedStores[productKey]?.negocioId ?? '' : '';
                        const status = productKey ? storeStatus[productKey] : null;
                        const title = getProductTitle(item);
                        const quantity = item.quantity || 1;

                        return (
                          <div key={stableKey} className="border rounded p-3">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <div>
                                <p className="fw-semibold mb-1">{title}</p>
                                <small className="text-muted">Cantidad: {quantity}</small>
                              </div>
                              {productKey && selectedStores[productKey] && (
                                <span className="badge bg-success">
                                  {selectedStores[productKey].nombreNegocio}
                                </span>
                              )}
                            </div>
                            {productKey ? (
                              <>
                                <label className="form-label">Selecciona la tienda para este producto</label>
                                <select
                                  className="form-select"
                                  value={selection}
                                  onChange={(event) =>
                                    handleStoreSelectionChange(productKey, event.target.value)
                                  }
                                  disabled={isCompleted || storesLoading}
                                >
                                  <option value="">Selecciona una tienda</option>
                                  {options.map((option) => (
                                    <option key={option.negocioId} value={option.negocioId}>
                                      {option.nombreNegocio}
                                      {option.ciudad ? ` – ${option.ciudad}` : ''}
                                      {option.precioVenta
                                        ? ` (${formatCurrency(option.precioVenta)})`
                                        : ''}
                                    </option>
                                  ))}
                                </select>
                                {status?.error && (
                                  <small className="text-danger d-block mt-1">{status.error}</small>
                                )}
                              </>
                            ) : (
                              <div className="alert alert-warning mb-0">
                                No se pudo identificar este producto. Actualiza el carrito para volver a intentarlo.
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="card shadow-sm border-0">
                <div className="card-body">
                  <h5 className="card-title mb-3">Pago</h5>
                  <p className="text-muted small mb-4">
                    Pagarás tu pedido exclusivamente con crypto usando tu wallet MetaMask.
                  </p>
                  <MetaMaskPayment
                    amountEth={totalInEth}
                    productId={undefined}
                    userId={user?.id || user?.username || null}
                    onCompleted={setLastCryptoPayment}
                    disabled={isCompleted || submitting || carritoItems.length === 0}
                  />

                  <div>
                    <label className="form-label">Notas adicionales</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Instrucciones o comentarios para la tienda"
                      disabled={isCompleted}
                    />
                  </div>
                </div>
              </div>

              {!isCompleted && (
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitting || carritoItems.length === 0}
                >
                  {submitting ? 'Procesando pedido...' : `Confirmar y pagar ${formatCurrency(total)}`}
                </button>
              )}
            </form>
          </div>

          <div className="col-lg-5">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h5 className="card-title mb-3">Resumen del pedido</h5>
                {items.length === 0 && !success && (
                  <div className="text-center text-muted py-4">
                    <i className="bi bi-cart-x fs-1 d-block mb-2"></i>
                    <p>Tu carrito está vacío. Añade productos desde el catálogo.</p>
                    <button className="btn btn-outline-primary" onClick={() => navigate('/home')}>
                      Ir al catálogo
                    </button>
                  </div>
                )}

                {(items.length > 0 || success) && (
                  <>
                    <div className="d-flex flex-column gap-3 mb-4">
                      {items.map((item, index) => {
                        const productKey = getProductKey(item);
                        const storeLabel = productKey && selectedStores[productKey]?.nombreNegocio;
                        return (
                          <div key={index} className="d-flex justify-content-between">
                            <div>
                              <p className="mb-1 fw-semibold">{getProductTitle(item)}</p>
                              <small className="text-muted d-block">Cantidad: {item.quantity || 1}</small>
                              {storeLabel && (
                                <small className="text-primary d-block">
                                  Tienda: {storeLabel}
                                </small>
                              )}
                            </div>
                            <span>{formatCurrency(getProductPrice(item) * (item.quantity || 1))}</span>
                          </div>
                        );
                      })}
                      {success && success.items && success.items.length > 0 && carritoItems.length === 0 && (
                        success.items.map((savedItem, idx) => (
                          <div key={`saved-${idx}`} className="d-flex justify-content-between">
                            <div>
                              <p className="mb-1 fw-semibold">Artículo #{savedItem.productoId}</p>
                              <small className="text-muted">Cantidad: {savedItem.cantidad}</small>
                              {savedItem.negocioId && (
                                <small className="text-primary d-block">
                                  Tienda ID: {savedItem.negocioId}
                                </small>
                              )}
                            </div>
                            <span>{formatCurrency(savedItem.subtotal)}</span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="border-top pt-3">
                      <div className="d-flex justify-content-between mb-2">
                        <span>Subtotal</span>
                        <span>{formatCurrency(subtotal)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Envío</span>
                        <span>{shippingCost === 0 ? 'Gratis' : formatCurrency(shippingCost)}</span>
                      </div>
                      <div className="d-flex justify-content-between fw-bold fs-5 mt-3">
                        <span>Total</span>
                        <span>{formatCurrency(total)}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
