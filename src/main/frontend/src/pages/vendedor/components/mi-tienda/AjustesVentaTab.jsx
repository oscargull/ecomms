import PropTypes from 'prop-types';
import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Circle, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { negocioService } from '../../../../services/api/negocioService';

export default function AjustesVentaTab({ business }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [horario, setHorario] = useState(business?.openingHours || '');
  const [deliveryRadiusKm, setDeliveryRadiusKm] = useState(
    business?.delivery_radius_km ?? business?.deliveryRadiusKm ?? 2
  );
  const [extraOutsideRadius, setExtraOutsideRadius] = useState(
    business?.delivery_extra_cost_outside_radius ?? business?.deliveryExtraCostOutsideRadius ?? 0
  );

  const center = useMemo(() => {
    const lat = business?.location?.latitude ?? business?.latitude;
    const lng = business?.location?.longitude ?? business?.longitude;
    if (lat != null && lng != null) {
      return [Number(lat), Number(lng)];
    }
    // Fallback: centro aproximado de Zamora
    return [41.5033, -5.7446];
  }, [business]);

  const radiusMeters = useMemo(() => {
    const value = Number(deliveryRadiusKm);
    if (Number.isNaN(value) || value <= 0) return 0;
    return value * 1000;
  }, [deliveryRadiusKm]);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(null), 3000);
    return () => clearTimeout(timer);
  }, [success]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = {
        openingHours: horario || null,
        delivery_radius_km:
          deliveryRadiusKm === '' || deliveryRadiusKm === null ? null : Number(deliveryRadiusKm),
        delivery_extra_cost_outside_radius:
          extraOutsideRadius === '' || extraOutsideRadius === null ? 0 : Number(extraOutsideRadius),
      };
      await negocioService.updateMyConfig(payload);
      setSuccess('Configuración de entrega guardada correctamente.');
    } catch (err) {
      console.error('Error guardando configuración de negocio:', err);
      setError(err?.message || 'No se pudo guardar la configuración');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h5 className="mb-4">Ajustes de Venta y Entrega</h5>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="alert">
          {success}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="mb-3">
          <label className="form-label">Horario de apertura</label>
          <input
            type="text"
            className="form-control"
            placeholder="Ej: Lun-Dom 09:00 - 21:00"
            value={horario}
            onChange={(e) => setHorario(e.target.value)}
          />
          <div className="form-text">
            Texto libre por ahora. Más adelante se puede estructurar por días de la semana.
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label d-flex justify-content-between">
            <span>Radio de entrega (km)</span>
            <span className="fw-semibold">{Number(deliveryRadiusKm || 0).toFixed(1)} km</span>
          </label>
          <input
            type="range"
            className="form-range"
            min="0"
            max="15"
            step="0.5"
            value={deliveryRadiusKm}
            onChange={(e) => setDeliveryRadiusKm(e.target.value)}
          />
          <div className="row mt-2">
            <div className="col-4">
              <input
                type="number"
                className="form-control form-control-sm"
                value={deliveryRadiusKm}
                min="0"
                max="15"
                step="0.1"
                onChange={(e) => setDeliveryRadiusKm(e.target.value)}
              />
            </div>
            <div className="col-8 d-flex align-items-center text-muted small">
              0 km significa sin radio específico desde el punto de vista de precios.
            </div>
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label">Suplemento fuera de radio (€)</label>
          <div className="input-group">
            <span className="input-group-text">€</span>
            <input
              type="number"
              className="form-control"
              min="0"
              step="0.5"
              value={extraOutsideRadius}
              onChange={(e) => setExtraOutsideRadius(e.target.value)}
            />
          </div>
          <div className="form-text">
            Este importe se añadirá a los costes de entrega si el cliente está fuera del radio.
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label">Vista previa del radio de entrega</label>
          <div className="border rounded overflow-hidden" style={{ height: 300 }}>
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={center} />
              {radiusMeters > 0 && (
                <Circle
                  center={center}
                  radius={radiusMeters}
                  pathOptions={{
                    color: '#0d6efd',
                    fillColor: '#0d6efd',
                    fillOpacity: 0.15,
                  }}
                />
              )}
            </MapContainer>
          </div>
        </div>

        <button className="btn btn-primary" type="submit" disabled={saving}>
          <i className="bi bi-save me-2"></i>
          {saving ? 'Guardando…' : 'Guardar Ajustes'}
        </button>
      </form>
    </div>
  );
}

AjustesVentaTab.propTypes = {
  business: PropTypes.object,
};

