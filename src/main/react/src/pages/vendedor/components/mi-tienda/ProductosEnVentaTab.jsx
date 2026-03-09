import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { negocioService } from '../../../../services/api/negocioService';
import StockStatusBadge from '../../../../components/ui/StockStatusBadge';
import InventorySelectionModal from '../../../../components/modals/InventorySelectionModal';
import ProductConfigModal from '../../../../components/modals/ProductConfigModal';
import ProductFilters from './ProductFilters';
import {
  normalizeInventoryResponse,
  formatPriceInput,
  filterProducts,
  buildCategoryOptions,
  filterInventoryItems,
  countSelectedInventory,
  mapProductoDTOToProduct
} from '../../../../utils/productHelpers';

export default function ProductosEnVentaTab({ business }) {
  const navigate = useNavigate();
  const negocioId = business?.negocioId ?? business?.negocio_id ?? business?.id;

  const [products, setProducts] = useState([]);
  const [viewMode, setViewMode] = useState('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOption, setSortOption] = useState('recent');
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [inventoryFilter, setInventoryFilter] = useState({
    category: 'all',
    stock: 'all',
    search: ''
  });
  const [inventorySelections, setInventorySelections] = useState({});
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [configProduct, setConfigProduct] = useState(null);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryError, setInventoryError] = useState(null);
  const [productsInVenta, setProductsInVenta] = useState([]);
  const [productsInVentaLoading, setProductsInVentaLoading] = useState(false);
  const [productsInVentaError, setProductsInVentaError] = useState(null);
  const [offerDrafts, setOfferDrafts] = useState({}); // { productId: { enOferta, precioRebajado } }

  useEffect(() => {
    if (!negocioId) {
      setInventoryItems([]);
      setProducts([]);
      return;
    }

    let cancelled = false;

    const fetchInventory = async () => {
      setInventoryLoading(true);
      setInventoryError(null);
      try {
        const response = await negocioService.getInventoryByNegocio(negocioId);
        if (cancelled) return;
        const normalized = normalizeInventoryResponse(response);
        console.log('Inventory response sample:', response?.data?.[0] || response?.[0]);
        console.log('Normalized inventory sample:', normalized[0]);
        setInventoryItems(normalized);
      } catch (error) {
        if (!cancelled) {
          console.error('Error loading inventory:', error);
          setInventoryError(error.message || 'No se pudo cargar el inventario');
          setInventoryItems([]);
        }
      } finally {
        if (!cancelled) {
          setInventoryLoading(false);
        }
      }
    };

    const fetchProductsInVenta = async () => {
      setProductsInVentaLoading(true);
      setProductsInVentaError(null);
      try {
        const response = await negocioService.getInventoryByNegocioAndEnVentaTrue(negocioId);
        if (cancelled) return;
        const productosData = response?.data || response || [];
        // mapea ProductoDTO a formato de producto y combina con datos de inventario para stock/precioVenta
        // nota: inventoryItems puede estar vacío en la primera carga, así que actualizamos productos cuando el inventario se carga
        if (inventoryItems.length > 0) {
          const mappedProducts = productosData.map(productoDto => mapProductoDTOToProduct(productoDto, inventoryItems));
          setProducts(mappedProducts);
        }
        setProductsInVenta(productosData);
      } catch (error) {
        if (!cancelled) {
          console.error('Error loading products in venta:', error);
          setProductsInVentaError(error.message || 'No se pudo cargar los productos en venta');
          setProducts([]);
          setProductsInVenta([]);
        }
      } finally {
        if (!cancelled) {
          setProductsInVentaLoading(false);
        }
      }
    };

    // primero obtiene inventario, luego productos en venta (que necesita datos de inventario para combinar)
    fetchInventory().then(() => {
      if (!cancelled) {
        fetchProductsInVenta();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [negocioId]);

  // vuelve a obtener productos cuando el inventario cambia (para actualizar stock/precioVenta)
  useEffect(() => {
    if (!negocioId || inventoryItems.length === 0) return;
    
    let cancelled = false;
    const fetchProductsInVenta = async () => {
      try {
        const response = await negocioService.getInventoryByNegocioAndEnVentaTrue(negocioId);
        if (cancelled) return;
        const productosData = response?.data || response || [];
        const mappedProducts = productosData.map(productoDto => mapProductoDTOToProduct(productoDto, inventoryItems));
        setProducts(mappedProducts);
        setProductsInVenta(productosData);
      } catch (error) {
        if (!cancelled) {
          console.error('Error refreshing products in venta:', error);
        }
      }
    };
    
    fetchProductsInVenta();
    return () => { cancelled = true; };
  }, [inventoryItems, negocioId]);

  useEffect(() => {
    const nextSelections = {};
    inventoryItems.forEach(item => {
      nextSelections[item.sku] = {
        selected: false,
        salePrice: formatPriceInput(item.suggestedSale)
      };
    });
    setInventorySelections(nextSelections);
  }, [inventoryItems]);

  const handleInventorySelection = sku => {
    setInventorySelections(prev => {
      const current = prev[sku] || { selected: false, salePrice: '0.00' };
      return {
        ...prev,
        [sku]: {
          ...current,
          selected: !current.selected
        }
      };
    });
  };

  const handleSelectAllInventory = selectAll => {
    setInventorySelections(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(key => {
        updated[key] = { ...updated[key], selected: selectAll };
      });
      return updated;
    });
  };

  const handleInventoryPriceChange = (sku, value) => {
    setInventorySelections(prev => ({
      ...prev,
      [sku]: {
        ...prev[sku],
        salePrice: value
      }
    }));
  };

  const handleAddInventoryProducts = async () => {
    const selectedItems = inventoryItems.filter(item => inventorySelections[item.sku]?.selected);
    
    if (!selectedItems.length) {
      setShowInventoryModal(false);
      return;
    }

    try {
      // prepara datos de productos para llamada a API
      const productosToAdd = selectedItems.map(item => {
        const priceValue = parseFloat(inventorySelections[item.sku]?.salePrice);
        // asegura que productoId sea un número, no un string
        let productoId = item.productoId;
        
        // maneja string productoId que puede ser "SKU-xxx" o un string numérico
        if (typeof productoId === 'string') {
          if (productoId.startsWith('SKU-')) {
            console.warn('Invalid productoId (SKU fallback) for item:', item);
            return null;
          }
          productoId = Number(productoId);
        }
        
        // asegura que sea un número válido
        if (!productoId || isNaN(productoId) || productoId <= 0) {
          console.error('Invalid productoId for item:', item, 'productoId:', item.productoId);
          throw new Error(`Producto ID inválido para ${item.nombre} (ID: ${item.productoId})`);
        }
        
        return {
          productoId: productoId,
          precioVenta: Number.isNaN(priceValue) || priceValue <= 0 ? item.suggestedSale : priceValue
        };
      }).filter(item => item != null && item.productoId != null); // filtra items inválidos

      if (productosToAdd.length === 0) {
        alert('No se pudieron procesar los productos seleccionados. Verifique que los productos tengan IDs válidos.');
        return;
      }

      console.log('Adding products to venta:', productosToAdd);

      // llama a API para establecer en_venta=true
      await negocioService.setProductosEnVenta(negocioId, productosToAdd);

      // Refetch products in venta to get updated list
      const response = await negocioService.getInventoryByNegocioAndEnVentaTrue(negocioId);
      const productosData = response?.data || response || [];
      const mappedProducts = productosData.map(productoDto => mapProductoDTOToProduct(productoDto, inventoryItems));
      setProducts(mappedProducts);
      setProductsInVenta(productosData);

      // reinicia selecciones
      setInventorySelections(prev => {
        const reset = { ...prev };
        Object.keys(reset).forEach(key => {
          reset[key] = { ...reset[key], selected: false };
        });
        return reset;
      });

      setShowInventoryModal(false);
      setViewMode('table');
    } catch (error) {
      console.error('Error adding products to venta:', error);
      alert('Error al añadir productos a la venta: ' + (error.message || 'Error desconocido'));
    }
  };

  const handlePriceEditStart = product => {
    setEditingPriceId(product.id);
    setPriceDraft(product.salePrice.toFixed(2));
  };

  const handlePriceSave = () => {
    const parsed = parseFloat(priceDraft);
    if (Number.isNaN(parsed)) {
      return;
    }
    setProducts(prev =>
      prev.map(product =>
        product.id === editingPriceId
          ? { ...product, salePrice: parseFloat(parsed.toFixed(2)) }
          : product
      )
    );
    setEditingPriceId(null);
    setPriceDraft('');
  };

  const handleToggleVisibility = productId => {
    setProducts(prev =>
      prev.map(product =>
        product.id === productId
          ? {
              ...product,
              visible: !product.visible,
              autoHidden: product.stock === 0 && product.visible
            }
          : product
      )
    );
  };

  const handleRemoveFromVenta = async (productId) => {
    try {
      await negocioService.removeProductoFromVenta(negocioId, productId);
      // Refetch products in venta to get updated list
      const response = await negocioService.getInventoryByNegocioAndEnVentaTrue(negocioId);
      const productosData = response?.data || response || [];
      const mappedProducts = productosData.map(productoDto => mapProductoDTOToProduct(productoDto, inventoryItems));
      setProducts(mappedProducts);
      setProductsInVenta(productosData);
    } catch (error) {
      console.error('Error removing product from venta:', error);
      alert('Error al eliminar producto de la venta: ' + (error.message || 'Error desconocido'));
    }
  };

  const handleOfferChange = (productId, field, value) => {
    setOfferDrafts(prev => ({
      ...prev,
      [productId]: {
        enOferta: field === 'enOferta' ? value : prev[productId]?.enOferta ?? false,
        precioRebajado:
          field === 'precioRebajado'
            ? value
            : prev[productId]?.precioRebajado ?? '',
      },
    }));
  };

  const handleToggleOffer = async (product) => {
    const current = offerDrafts[product.id] || {
      enOferta: !!product.enOferta,
      precioRebajado: product.precioRebajado ?? '',
    };

    const nextEnOferta = !current.enOferta;
    const rawPrecio = current.precioRebajado || product.salePrice;
    const precioRebajado = parseFloat(rawPrecio);

    if (nextEnOferta && (Number.isNaN(precioRebajado) || precioRebajado <= 0)) {
      alert('Introduce un precio rebajado válido para activar la oferta.');
      return;
    }

    try {
      await negocioService.setProductoEnOferta(
        negocioId,
        product.id,
        nextEnOferta,
        nextEnOferta ? precioRebajado : null
      );

      // actualiza estado local de UI
      setProducts(prev =>
        prev.map(p =>
          p.id === product.id
            ? {
                ...p,
                enOferta: nextEnOferta,
                precioRebajado: nextEnOferta ? precioRebajado : null,
              }
            : p
        )
      );

      setOfferDrafts(prev => ({
        ...prev,
        [product.id]: {
          enOferta: nextEnOferta,
          precioRebajado: nextEnOferta ? precioRebajado.toString() : '',
        },
      }));
    } catch (error) {
      console.error('Error al actualizar la oferta:', error);
      alert('Error al actualizar la oferta: ' + (error.message || 'Error desconocido'));
    }
  };

  const handleAction = (action, product) => {
    switch (action) {
      case 'edit':
        setConfigProduct(product);
        break;
      case 'inventory':
        navigate('/vendedor/inventario');
        break;
      case 'pedido':
        navigate('/vendedor/pedidos');
        break;
      case 'duplicate':
        setProducts(prev => [
          ...prev,
          {
            ...product,
            id: `${product.id}-copy-${Date.now()}`,
            nombre: `${product.nombre} (Duplicado)`
          }
        ]);
        break;
      case 'hide':
        handleToggleVisibility(product.id);
        break;
      case 'remove':
        handleRemoveFromVenta(product.id);
        break;
      default:
        break;
    }
  };

  const handleConfigSave = updatedProduct => {
    setProducts(prev =>
      prev.map(product =>
        product.id === updatedProduct.id ? { ...updatedProduct } : product
      )
    );
    setConfigProduct(null);
  };

  const handleConfigVisibility = (productId, visible) => {
    setProducts(prev =>
      prev.map(product =>
        product.id === productId ? { ...product, visible } : product
      )
    );
  };

  const filteredProducts = filterProducts(products, {
    searchTerm,
    categoryFilter,
    sortOption
  });

  const categoryOptions = buildCategoryOptions(inventoryItems, products);

  const inventoryFilteredItems = filterInventoryItems(inventoryItems, inventoryFilter);

  const selectedInventoryCount = countSelectedInventory(inventorySelections);

  const anyOutOfStock = filteredProducts.some(product => product.stock === 0);

  return (
    <div>
      <ProductFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        sortOption={sortOption}
        onSortChange={setSortOption}
        categoryOptions={categoryOptions}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onAddProduct={() => setShowInventoryModal(true)}
      />

      {products.length === 0 ? (
        <div className="text-center py-5 border rounded-4 bg-light">
          <div className="fs-1 mb-3">🏪</div>
          <h5 className="fw-bold mb-2">Tu tienda está vacía</h5>
          <p className="text-muted mb-4">Añade productos para empezar a vender</p>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <button
              className="btn btn-outline-primary"
              onClick={() => setShowInventoryModal(true)}
            >
              Añadir desde Inventario
            </button>
            <button className="btn btn-primary">Crear Nuevo Producto</button>
          </div>
        </div>
      ) : (
        <>
          {anyOutOfStock && (
            <div className="alert alert-warning d-flex align-items-center gap-3 rounded-4">
              <i className="bi bi-exclamation-triangle-fill fs-4 text-warning"></i>
              <div>
                <strong>Producto agotado:</strong> Algunos artículos se han ocultado
                automáticamente por falta de stock.
              </div>
              <button
                className="btn btn-sm btn-outline-primary ms-auto"
                onClick={() => navigate('/vendedor/pedidos')}
              >
                Hacer Pedido a Proveedor
              </button>
            </div>
          )}

          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <div className="btn-group" role="group">
              <button
                className={`btn btn-outline-secondary ${
                  viewMode === 'table' ? 'active' : ''
                }`}
                onClick={() => setViewMode('table')}
              >
                Tabla
              </button>
              <button
                className={`btn btn-outline-secondary ${
                  viewMode === 'card' ? 'active' : ''
                }`}
                onClick={() => setViewMode('card')}
              >
                Tarjetas
              </button>
            </div>
            <div className="ms-auto d-flex flex-wrap gap-2">
              <button className="btn btn-outline-secondary">Importar CSV</button>
              <button className="btn btn-outline-secondary">Exportar</button>
              <button className="btn btn-primary" onClick={() => setShowInventoryModal(true)}>
                Añadir Producto a la Venta
              </button>
            </div>
          </div>

          {viewMode === 'table' ? (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Visible</th>
                    <th>Imagen</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product.id}>
                      <td>
                        <button
                          className="btn btn-link p-0 border-0"
                          onClick={() => handleToggleVisibility(product.id)}
                          title={product.visible ? 'Ocultar' : 'Mostrar'}
                        >
                          <i
                            className={`bi ${
                              product.visible ? 'bi-dot text-primary fs-2' : 'bi-circle text-muted fs-5'
                            }`}
                          ></i>
                        </button>
                      </td>
                      <td>
                        <img
                          src={product.imagen}
                          alt={product.nombre}
                          className={`${product.visible ? '' : 'opacity-50'}`}
                          style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '12px' }}
                        />
                      </td>
                      <td>
                        <div className="fw-semibold">{product.nombre}</div>
                        <small className="text-muted">SKU: {product.sku}</small>
                      </td>
                      <td>{product.categoria || '-'}</td>
                      <td>
                        {editingPriceId === product.id ? (
                          <div className="d-flex align-items-center gap-2">
                            <div className="input-group input-group-sm" style={{ maxWidth: '140px' }}>
                              <span className="input-group-text">€</span>
                              <input
                                type="number"
                                className="form-control"
                                value={priceDraft}
                                onChange={e => setPriceDraft(e.target.value)}
                              />
                            </div>
                            <button className="btn btn-success btn-sm" onClick={handlePriceSave}>
                              ✓
                            </button>
                            <button
                              className="btn btn-light btn-sm"
                              onClick={() => {
                                setEditingPriceId(null);
                                setPriceDraft('');
                              }}
                            >
                              ✗
                            </button>
                          </div>
                        ) : (
                          <button
                            className="btn btn-link p-0 text-decoration-none"
                            onClick={() => handlePriceEditStart(product)}
                          >
                            € {product.salePrice.toFixed(2)}
                          </button>
                        )}
                      </td>
                      <td>
                        <div className="d-flex flex-column gap-1">
                          <StockStatusBadge stock={product.stock} />
                          <div className="small">
                            {product.enOferta && product.precioRebajado ? (
                              <>
                                <span className="badge bg-danger me-1">En oferta</span>
                                <span className="text-decoration-line-through me-1">
                                  € {product.salePrice.toFixed(2)}
                                </span>
                                <strong>€ {product.precioRebajado.toFixed(2)}</strong>
                              </>
                            ) : (
                              <span className="text-muted">Sin oferta</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="btn-group">
                          <button
                            className="btn btn-light btn-sm dropdown-toggle"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                          >
                            ...
                          </button>
                          <ul className="dropdown-menu dropdown-menu-end">
                            <li>
                              <div className="dropdown-item">
                                <div className="form-check form-switch mb-2">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`offerSwitch-${product.id}`}
                                    checked={offerDrafts[product.id]?.enOferta ?? !!product.enOferta}
                                    onChange={e =>
                                      handleOfferChange(product.id, 'enOferta', e.target.checked)
                                    }
                                  />
                                  <label
                                    className="form-check-label"
                                    htmlFor={`offerSwitch-${product.id}`}
                                  >
                                    En oferta
                                  </label>
                                </div>
                                <div className="input-group input-group-sm mb-2">
                                  <span className="input-group-text">€</span>
                                  <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Precio rebajado"
                                    value={
                                      offerDrafts[product.id]?.precioRebajado ??
                                      (product.precioRebajado ?? '')
                                    }
                                    onChange={e =>
                                      handleOfferChange(
                                        product.id,
                                        'precioRebajado',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>
                                <button
                                  className="btn btn-sm btn-primary w-100"
                                  onClick={() => handleToggleOffer(product)}
                                >
                                  {offerDrafts[product.id]?.enOferta ?? product.enOferta
                                    ? 'Actualizar oferta'
                                    : 'Activar oferta'}
                                </button>
                              </div>
                            </li>
                            <li>
                              <button className="dropdown-item" onClick={() => handleAction('edit', product)}>
                                ✏️ Editar Detalles
                              </button>
                            </li>
                            <li>
                              <button className="dropdown-item" onClick={() => handleAction('inventory', product)}>
                                📦 Ver en Inventario
                              </button>
                            </li>
                            <li>
                              <button className="dropdown-item" onClick={() => handleAction('pedido', product)}>
                                🛒 Hacer Pedido a Proveedor
                              </button>
                            </li>
                            <li>
                              <button className="dropdown-item" onClick={() => handleAction('duplicate', product)}>
                                ➕ Duplicar
                              </button>
                            </li>
                            <li>
                              <hr className="dropdown-divider" />
                            </li>
                            <li>
                              <button className="dropdown-item" onClick={() => handleAction('hide', product)}>
                                {product.visible ? '👁️ Ocultar de Tienda' : '👁️ Mostrar en Tienda'}
                              </button>
                            </li>
                            <li>
                              <button
                                className="dropdown-item text-danger"
                                onClick={() => handleAction('remove', product)}
                              >
                                🗑️ Eliminar de Venta
                              </button>
                            </li>
                          </ul>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="row g-3">
              {filteredProducts.map(product => (
                <div className="col-md-6 col-lg-4" key={product.id}>
                  <div className={`card h-100 shadow-sm ${product.visible ? '' : 'border-dashed opacity-75'}`}>
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between mb-2">
                        <span className="badge bg-light text-dark">
                          {product.visible ? '● Visible' : '○ Oculto'}
                        </span>
                        <button
                          className="btn btn-link text-decoration-none p-0"
                          onClick={() => handleToggleVisibility(product.id)}
                        >
                          {product.visible ? 'Ocultar' : 'Mostrar'}
                        </button>
                      </div>
                      <div
                        className="rounded-4 mb-3"
                        style={{
                          backgroundImage: `url(${product.imagen})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          height: '160px'
                        }}
                      ></div>
                      <h5>{product.nombre}</h5>
                      <p className="text-muted small mb-2">{product.categoria || 'Sin categoría'}</p>
                      <div className="mb-2">
                        <strong>Precio:</strong> € {product.salePrice.toFixed(2)}
                      </div>
                      <div className="mb-3">
                        <strong>Stock:</strong> <StockStatusBadge stock={product.stock} inline />
                      </div>
                      <div className="mt-auto d-flex flex-wrap gap-2">
                        <button className="btn btn-outline-secondary btn-sm" onClick={() => handleAction('edit', product)}>
                          Editar
                        </button>
                        <button
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() => handleAction('inventory', product)}
                        >
                          Ver en Inventario
                        </button>
                        <div className="btn-group ms-auto">
                          <button
                            className="btn btn-light btn-sm dropdown-toggle"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                          >
                            ...
                          </button>
                          <ul className="dropdown-menu dropdown-menu-end">
                            <li>
                              <button className="dropdown-item" onClick={() => handleAction('pedido', product)}>
                                🛒 Hacer Pedido a Proveedor
                              </button>
                            </li>
                            <li>
                              <button className="dropdown-item" onClick={() => handleAction('duplicate', product)}>
                                ➕ Duplicar
                              </button>
                            </li>
                            <li>
                              <button className="dropdown-item" onClick={() => handleAction('hide', product)}>
                                {product.visible ? 'Ocultar de Tienda' : 'Mostrar en Tienda'}
                              </button>
                            </li>
                            <li>
                              <button
                                className="dropdown-item text-danger"
                                onClick={() => handleAction('remove', product)}
                              >
                                Eliminar
                              </button>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <InventorySelectionModal
        isOpen={showInventoryModal}
        onClose={() => setShowInventoryModal(false)}
        items={inventoryFilteredItems}
        categoryOptions={categoryOptions}
        filters={inventoryFilter}
        onFiltersChange={setInventoryFilter}
        selections={inventorySelections}
        onToggleItem={handleInventorySelection}
        onToggleAll={handleSelectAllInventory}
        onPriceChange={handleInventoryPriceChange}
        selectedCount={selectedInventoryCount}
        totalCount={inventoryItems.length}
        onConfirm={handleAddInventoryProducts}
        loading={inventoryLoading}
        error={inventoryError}
      />

      <ProductConfigModal
        product={configProduct}
        onClose={() => setConfigProduct(null)}
        onSave={handleConfigSave}
        onViewInventory={() => navigate('/vendedor/inventario')}
        onVisibilityChange={handleConfigVisibility}
      />
    </div>
  );
}

ProductosEnVentaTab.propTypes = {
  business: PropTypes.object
};
