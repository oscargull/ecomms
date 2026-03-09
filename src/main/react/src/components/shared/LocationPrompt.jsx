import { useState, useEffect } from 'react';
import { clienteService } from '../../services/api/clienteService';

export default function LocationPrompt({ clienteId, hasLocationInDB, onLocationSaved }) {
  const [showPrompt, setShowPrompt] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if location is already saved in localStorage or if prompt was dismissed this session
    const savedLocation = localStorage.getItem('cliente_location');
    const dismissedThisSession = sessionStorage.getItem('location_prompt_dismissed');
    
    // Show prompt if:
    // 1. No location in DB AND
    // 2. No location in localStorage AND
    // 3. Not dismissed this session AND
    // 4. clienteId exists
    if (!hasLocationInDB && !savedLocation && !dismissedThisSession && clienteId) {
      setShowPrompt(true);
    }
  }, [clienteId, hasLocationInDB]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Save to localStorage
          localStorage.setItem('cliente_location', JSON.stringify({
            latitud: latitude,
            longitud: longitude,
            timestamp: Date.now()
          }));

          // Save to database
          if (clienteId) {
            await clienteService.updateLocation(clienteId, latitude, longitude);
          }

          setShowPrompt(false);
          if (onLocationSaved) {
            onLocationSaved({ latitud: latitude, longitud: longitude });
          }
        } catch (err) {
          console.error('Error saving location:', err);
          setError('Error al guardar la ubicación');
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        setError('No se pudo obtener tu ubicación. Por favor, permite el acceso a la ubicación en tu navegador.');
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Store dismissal to avoid showing again this session
    sessionStorage.setItem('location_prompt_dismissed', 'true');
  };

  if (!showPrompt) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        maxWidth: '400px',
        width: '90%',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
      }}>
        <h5 style={{ marginBottom: '16px', fontWeight: 'bold' }}>
          📍 Ubicación requerida
        </h5>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Para poder realizar entregas a tu ubicación, necesitamos acceso a tu ubicación actual.
          Esta información se guardará de forma segura y solo se usará para las entregas.
        </p>
        
        {error && (
          <div style={{
            padding: '12px',
            background: '#fee',
            color: '#c33',
            borderRadius: '6px',
            marginBottom: '16px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={handleDismiss}
            style={{
              padding: '10px 20px',
              background: '#f0f0f0',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
            disabled={loading}
          >
            Más tarde
          </button>
          <button
            onClick={requestLocation}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'Obteniendo...' : 'Permitir ubicación'}
          </button>
        </div>
      </div>
    </div>
  );
}

