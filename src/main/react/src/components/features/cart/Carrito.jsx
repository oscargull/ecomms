import { useEffect, useState } from 'react';

function Carrito(){
  const [items, setItems] = useState([]);

  const load = () => {
    const cart = JSON.parse(sessionStorage.getItem('userCart') || '[]');
    setItems(cart);
  };

  useEffect(() => {
    load();
  }, []);

  const clear = () => {
    sessionStorage.removeItem('userCart');
    setItems([]);
  };

  return (
    <div style={{ background: 'white', padding: 16, borderRadius: 10 }}>
      <h3 style={{ marginTop: 0 }}>🛒 Carrito temporal ({items.length})</h3>
      {items.length === 0 ? (
        <p style={{ color: '#666' }}>El carrito está vacío</p>
      ) : (
        <div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {items.map((p, index) => {
              const itemKey = p.id || p.productoId || p.codigo || p.code || p.__cartId || index;
              return (
                <li key={itemKey} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: '1px solid #eee' }}>
                  {(p.image || p.image_small_url || p.urlImagen) && (
                    <img 
                      src={p.image || p.image_small_url || p.urlImagen} 
                      alt={p.title || p.product_name || p.titulo || 'Producto'} 
                      style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4 }} 
                    />
                  )}
                  <span style={{ flex: 1 }}>{p.title || p.product_name || p.titulo || 'Producto'}</span>
                  {(p.price || p.precio) !== undefined && (
                    <span style={{ fontWeight: 'bold' }}>
                      €{typeof (p.price || p.precio) === 'number' 
                        ? (p.price || p.precio).toFixed(2) 
                        : (p.price || p.precio)}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button onClick={load}>Refrescar</button>
            <button onClick={clear}>Vaciar</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Carrito;


