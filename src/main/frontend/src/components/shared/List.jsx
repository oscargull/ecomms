import { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { apiClient } from '../../services/api/baseApi';
import GridContainer from '../grid/GridContainer';

function List({ 
  title, 
  apiUrl, 
  columns, 
  renderActions, 
  emptyMessage = 'No hay elementos para mostrar.',
  dataConfig = {}
}, ref)  {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      // Use apiClient directly instead of dataService
      const data = await apiClient.get(apiUrl);
      setItems(data);
    } catch (err) {
      setError(err && err.message ? err.message : 'Error desconocido');
      console.error('List fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [apiUrl, JSON.stringify(dataConfig)]);

  useImperativeHandle(ref, () => ({
    refresh: fetchData
  }));

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        Error: {error}
      </div>
    );
  }

  return (
    <GridContainer>
      <div className="py-4">
        <h1 className="text-center mb-4">{title}</h1>
        {(!items || items.length === 0) ? (
          <div className="text-center text-muted py-5">
            <p className="lead">{emptyMessage}</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover table-striped">
              <thead className="table-dark">
                <tr>
                  {columns.map(col => <th key={col.key}>{col.label}</th>)}
                  {renderActions && <th className="text-center">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.id || item.producto_id || item.almacen_id || item.destino_id || item.pedido_id || item.user_id || index}>
                    {columns.map(col => (
                      <td key={col.key}>
                        {col.render ? col.render(item) : (item[col.key] ?? '-')}
                      </td>
                    ))}
                    {renderActions && (
                      <td>
                        <div className="d-flex gap-2 justify-content-center">
                          {renderActions(item)}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </GridContainer>
  );
};


export default List;


