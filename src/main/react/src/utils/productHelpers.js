/**
 * Funciones helper para manejo de productos e inventario
 */

/**
 * Normaliza la respuesta del inventario del API
 */
export function normalizeInventoryResponse(response) {
  if (!response) return [];
  const list = Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response)
      ? response
      : [];
  return list.map((item, index) => mapInventoryResponseItem(item, index));
}

/**
 * Mapea un item de inventario de la respuesta del API
 */
export function mapInventoryResponseItem(item, fallbackIndex = 0) {
  // maneja tanto producto_id (desde JSON) como productoId (camelCase)
  const productoId = item?.producto_id ?? item?.productoId ?? item?.id;
  const sku = item?.codigo || item?.sku || `SKU-${productoId ?? fallbackIndex}`;
  const stock = safeNumber(item?.stock ?? item?.cantidadDisponible ?? item?.cantidad, 0);
  const cost = safeNumber(item?.precioCoste ?? item?.precio, 0);
  const baseSale = safeNumber(item?.precioVenta ?? item?.precio, 0);
  const suggestedSale = cost > 0 ? Number((cost * 1.3).toFixed(2)) : (baseSale || 0);

  return {
    productoId: productoId ?? sku,
    sku,
    nombre: item?.titulo || item?.nombre || 'Producto sin nombre',
    categoria: item?.categoria || 'Sin categoría',
    stock,
    marca: item?.marca || 'Sin marca',
    costo: cost,
    imagen: item?.urlImagen || item?.imagen || 'https://via.placeholder.com/120?text=Producto',
    descripcion: item?.descripcion || '',
    tags: item?.tags || [],
    suggestedSale
  };
}

/**
 * Convierte un valor a número de forma segura
 */
export function safeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Formatea un precio para input
 */
export function formatPriceInput(value) {
  const num = safeNumber(value, 0);
  return num === 0 ? '0.00' : num.toFixed(2);
}

/**
 * Filtra productos según criterios
 */
export function filterProducts(products, { searchTerm, categoryFilter, sortOption }) {
  let result = [...products];
  const query = searchTerm.trim().toLowerCase();
  if (query) {
    result = result.filter(product =>
      [product.nombre, product.categoria, product.marca]
        .filter(Boolean)
        .some(text => text.toLowerCase().includes(query))
    );
  }
  if (categoryFilter !== 'all') {
    result = result.filter(product => product.categoria === categoryFilter);
  }
  switch (sortOption) {
    case 'priceAsc':
      result.sort((a, b) => a.salePrice - b.salePrice);
      break;
    case 'priceDesc':
      result.sort((a, b) => b.salePrice - a.salePrice);
      break;
    case 'stock':
      result.sort((a, b) => b.stock - a.stock);
      break;
    default:
      result.sort((a, b) => (a.visible === b.visible ? 0 : a.visible ? -1 : 1));
      break;
  }
  return result;
}

/**
 * Construye opciones de categorías únicas
 */
export function buildCategoryOptions(inventoryItems, products) {
  const categories = new Set();
  [...inventoryItems, ...products].forEach(item => {
    if (item?.categoria && item.categoria !== 'Sin categoría') {
      categories.add(item.categoria);
    }
  });
  return Array.from(categories);
}

/**
 * Filtra items de inventario según criterios
 */
export function filterInventoryItems(items, filters) {
  let list = [...items];
  const query = filters.search.trim().toLowerCase();
  if (query) {
    list = list.filter(item =>
      [item.nombre, item.categoria, item.sku]
        .filter(Boolean)
        .some(text => text.toLowerCase().includes(query))
    );
  }
  if (filters.category !== 'all') {
    list = list.filter(item => item.categoria === filters.category);
  }
  if (filters.stock === 'available') {
    list = list.filter(item => item.stock > 0);
  } else if (filters.stock === 'out') {
    list = list.filter(item => item.stock === 0);
  }
  return list;
}

/**
 * Cuenta items seleccionados del inventario
 */
export function countSelectedInventory(selections) {
  return Object.values(selections).reduce(
    (count, selection) => count + (selection?.selected ? 1 : 0),
    0
  );
}

/**
 * Mapea un ProductoDTO a formato de producto
 */
export function mapProductoDTOToProduct(productoDto, inventoryItems) {
  // maneja tanto producto_id (desde JSON) como productoId (camelCase)
  const productoId = productoDto?.producto_id ?? productoDto?.productoId;
  
  // busca el item de inventario coincidente por productoId o codigo
  const inventoryItem = inventoryItems.find(
    item => {
      const itemProductoId = item.productoId;
      const dtoProductoId = productoDto?.producto_id ?? productoDto?.productoId;
      return itemProductoId === dtoProductoId || item.sku === productoDto?.codigo;
    }
  );

  // extrae datos del ProductoDTO
  const sku = productoDto?.codigo || `SKU-${productoId}`;
  const nombre = productoDto?.titulo || 'Producto sin nombre';
  const categoria = productoDto?.categoria || 'Sin categoría';
  const marca = productoDto?.marca || 'Sin marca';
  const imagen = productoDto?.urlImagen || 'https://via.placeholder.com/120?text=Producto';
  const descripcion = productoDto?.descripcion || '';

  // obtiene stock y precioVenta del item de inventario si está disponible
  const stock = inventoryItem?.stock ?? 0;
  const costo = inventoryItem?.costo ?? safeNumber(productoDto?.precio, 0);
  const salePrice = inventoryItem?.suggestedSale ?? safeNumber(productoDto?.precio, 0);
  const tags = inventoryItem?.tags || [];

  return {
    id: productoId,
    sku,
    nombre,
    categoria,
    marca,
    stock,
    costo,
    salePrice,
    visible: stock > 0,
    autoHidden: stock === 0,
    imagen,
    descripcion,
    tags
  };
}

/**
 * Mapea un item de inventario a formato de producto
 */
export function mapInventoryItemToProduct(item) {
  const salePrice = safeNumber(item.suggestedSale || item.costo || 0, 0);
  return {
    id: item.productoId ?? item.sku,
    sku: item.sku,
    nombre: item.nombre,
    categoria: item.categoria,
    marca: item.marca,
    stock: item.stock,
    costo: item.costo,
    salePrice,
    visible: item.stock > 0,
    autoHidden: item.stock === 0,
    imagen: item.imagen,
    descripcion: item.descripcion,
    tags: item.tags
  };
}

