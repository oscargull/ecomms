import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ZAMORA_BOUNDS, ZAMORA_CENTER } from '../../../utils/mapBounds';

// Mapa principal de monitorización de entregas con MapLibre GL JS.
// Nota: este componente ahora soporta:
// - Animaciones de entregas en tiempo real.
// - Rutas completas mostradas como polilíneas.
// - Marcadores animados que se mueven a lo largo de las rutas.
// - Círculos diferenciados para todas las tiendas (negocios).
const MainDeliveryMapLibre = ({ deliveries = [], stores = [] }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const storeMarkersRef = useRef([]);
  const deliveryMarkersRef = useRef([]);
  const animationFramesRef = useRef({});
  const routeAnimationRefs = useRef({}); // Referencias para animaciones de rutas

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Función para inicializar el mapa
    const initializeMap = () => {
      if (mapRef.current) return;

      const bounds = [
        [ZAMORA_BOUNDS.southWest[1], ZAMORA_BOUNDS.southWest[0]],
        [ZAMORA_BOUNDS.northEast[1], ZAMORA_BOUNDS.northEast[0]],
      ];

      // Usar un estilo más confiable basado en OpenStreetMap
      const mapStyle = {
        version: 8,
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: [
              'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
            ],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm-tiles',
            type: 'raster',
            source: 'osm-tiles',
            minzoom: 0,
            maxzoom: 19
          }
        ]
      };

      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: mapStyle,
        center: [ZAMORA_CENTER[1], ZAMORA_CENTER[0]],
        zoom: 13,
        pitch: 55,
        bearing: -20,
        maxBounds: bounds,
        antialias: true,
      });

      // Manejar errores de carga del estilo
      map.on('error', (e) => {
        console.error('MapLibre error:', e);
        // Si falla, intentar con el estilo demo como fallback
        if (e.error && e.error.message && e.error.message.includes('style')) {
          map.setStyle('https://demotiles.maplibre.org/style.json');
        }
      });

      // Asegurar que el mapa se redimensione correctamente después de cargar
      map.on('load', () => {
        map.resize();
      });

      map.addControl(new maplibregl.NavigationControl());

      mapRef.current = map;
    };

    // Asegurar que el contenedor tenga dimensiones válidas
    const container = mapContainerRef.current;
    if (container.offsetWidth === 0 || container.offsetHeight === 0) {
      // Esperar a que el contenedor tenga dimensiones
      const checkDimensions = setInterval(() => {
        if (container.offsetWidth > 0 && container.offsetHeight > 0) {
          clearInterval(checkDimensions);
          initializeMap();
        }
      }, 100);
      return () => clearInterval(checkDimensions);
    }

    initializeMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Capa de rutas de entregas con animación progresiva (spider sprawl)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Cancelar animaciones de rutas anteriores
    Object.values(routeAnimationRefs.current).forEach((frameId) => {
      if (frameId) cancelAnimationFrame(frameId);
    });
    routeAnimationRefs.current = {};

    const updateRoutesLayer = () => {
      if (!map.isStyleLoaded()) {
        map.once('load', updateRoutesLayer);
        return;
      }

      // Limpiar fuentes y capas de rutas anteriores
      deliveries.forEach((delivery) => {
        const traveledSourceId = `route-traveled-${delivery.id}`;
        const remainingSourceId = `route-remaining-${delivery.id}`;
        const traveledLayerId = `route-traveled-layer-${delivery.id}`;
        const remainingLayerId = `route-remaining-layer-${delivery.id}`;

        if (map.getLayer(traveledLayerId)) map.removeLayer(traveledLayerId);
        if (map.getLayer(remainingLayerId)) map.removeLayer(remainingLayerId);
        if (map.getSource(traveledSourceId)) map.removeSource(traveledSourceId);
        if (map.getSource(remainingSourceId)) map.removeSource(remainingSourceId);
      });

      deliveries
        .filter((d) => d?.routeCoordinates && Array.isArray(d.routeCoordinates) && d.routeCoordinates.length > 0)
        .forEach((delivery) => {
          // Convertir coordenadas a formato [lng, lat] para MapLibre
          const allCoordinates = delivery.routeCoordinates.map(coord => {
            if (Array.isArray(coord) && coord.length >= 2) {
              return [Number(coord[1]), Number(coord[0])];
            }
            return coord;
          });

          if (allCoordinates.length === 0) return;

          const traveledSourceId = `route-traveled-${delivery.id}`;
          const remainingSourceId = `route-remaining-${delivery.id}`;
          const traveledLayerId = `route-traveled-layer-${delivery.id}`;
          const remainingLayerId = `route-remaining-layer-${delivery.id}`;

          // Crear fuente para ruta completa (remaining)
          const remainingFeature = {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: allCoordinates,
            },
            properties: {
              id: delivery.id,
            },
          };

          // Crear fuente para ruta viajada (inicialmente vacía)
          const traveledFeature = {
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: allCoordinates.length > 0 ? [allCoordinates[0]] : [],
            },
            properties: {
              id: delivery.id,
            },
          };

          // Agregar fuentes
          map.addSource(traveledSourceId, {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: [traveledFeature],
            },
          });

          map.addSource(remainingSourceId, {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: [remainingFeature],
            },
          });

          // Agregar capa para ruta restante (gris, más delgada)
          map.addLayer({
            id: remainingLayerId,
            type: 'line',
            source: remainingSourceId,
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#9ca3af',
              'line-width': 3,
              'line-opacity': 0.4,
            },
          });

          // Agregar capa para ruta viajada (azul, más gruesa)
          map.addLayer({
            id: traveledLayerId,
            type: 'line',
            source: traveledSourceId,
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#3b82f6',
              'line-width': 5,
              'line-opacity': 0.8,
            },
          });

          // Iniciar animación progresiva de la ruta
          const progress = Math.min(100, Math.max(0, delivery.progress || 0));
          const durationSeconds = delivery.estimatedTime ? delivery.estimatedTime * 60 : 45;
          const totalDurationMs = durationSeconds * 1000;
          const startTime = performance.now();
          const totalPoints = allCoordinates.length;

          // Referencia para almacenar progreso actualizado
          const progressRef = { value: progress };
          let lastProgressValue = progress; // Trackear progreso anterior
          routeAnimationRefs.current[`${delivery.id}_progress`] = progressRef;

          const animateRoute = () => {
            const currentProgress = Math.min(100, Math.max(0, progressRef.value));
            
            // Calcular cuántos puntos mostrar basado en el progreso
            const traveledPoints = Math.min(
              totalPoints,
              Math.max(1, Math.ceil((currentProgress / 100) * totalPoints))
            );

            // Si el progreso no ha cambiado, usar tiempo transcurrido para animación
            let actualTraveledPoints = traveledPoints;
            if (currentProgress === 0 || currentProgress === lastProgressValue) {
              const now = performance.now();
              const elapsed = now - startTime;
              const t = Math.min(elapsed / totalDurationMs, 1);
              actualTraveledPoints = Math.min(
                totalPoints,
                Math.max(1, Math.ceil(t * totalPoints))
              );
            } else {
              lastProgressValue = currentProgress;
            }

            // Obtener coordenadas viajadas (desde inicio hasta punto actual)
            const traveledCoords = allCoordinates.slice(0, actualTraveledPoints);
            // Ruta restante: desde el punto actual hasta el final (conecta con la viajada)
            const remainingCoords = actualTraveledPoints < totalPoints 
              ? allCoordinates.slice(actualTraveledPoints - 1)
              : [];

            // Actualizar fuente de ruta viajada
            const traveledSource = map.getSource(traveledSourceId);
            if (traveledSource) {
              traveledSource.setData({
                type: 'FeatureCollection',
                features: [{
                  type: 'Feature',
                  geometry: {
                    type: 'LineString',
                    coordinates: traveledCoords,
                  },
                  properties: {
                    id: delivery.id,
                  },
                }],
              });
            }

            // Actualizar fuente de ruta restante (solo si hay ruta restante)
            const remainingSource = map.getSource(remainingSourceId);
            if (remainingSource) {
              if (remainingCoords.length > 1) {
                remainingSource.setData({
                  type: 'FeatureCollection',
                  features: [{
                    type: 'Feature',
                    geometry: {
                      type: 'LineString',
                      coordinates: remainingCoords,
                    },
                    properties: {
                      id: delivery.id,
                    },
                  }],
                });
              } else {
                // Ocultar ruta restante si está completa
                remainingSource.setData({
                  type: 'FeatureCollection',
                  features: [],
                });
              }
            }

            // Continuar animando si la entrega está activa
            if (delivery.estado === 'ACTIVE' || delivery.estado === 'IN_PROGRESS') {
              if (actualTraveledPoints < totalPoints) {
                routeAnimationRefs.current[delivery.id] = requestAnimationFrame(animateRoute);
              } else {
                // Ruta completa, mostrar toda en azul
                delete routeAnimationRefs.current[delivery.id];
              }
            } else {
              // Entrega completada, mostrar toda la ruta en azul
              delete routeAnimationRefs.current[delivery.id];
            }
          };

          // Iniciar animación
          routeAnimationRefs.current[delivery.id] = requestAnimationFrame(animateRoute);
        });
    };

    updateRoutesLayer();

    // Actualizar progreso de animaciones existentes cuando deliveries cambia
    deliveries.forEach((delivery) => {
      const progressRef = routeAnimationRefs.current[`${delivery.id}_progress`];
      if (progressRef) {
        progressRef.value = Math.min(100, Math.max(0, delivery.progress || 0));
      }
    });

    return () => {
      // Limpiar animaciones
      Object.values(routeAnimationRefs.current).forEach((frameId) => {
        if (typeof frameId === 'number' && frameId) {
          cancelAnimationFrame(frameId);
        }
      });
      routeAnimationRefs.current = {};
    };
  }, [deliveries]);

  // Marcadores animados de entregas
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Limpiar marcadores y animaciones anteriores
    deliveryMarkersRef.current.forEach((marker) => marker.remove());
    deliveryMarkersRef.current = [];
    
    // Cancelar todas las animaciones anteriores
    Object.values(animationFramesRef.current).forEach((frameId) => {
      if (frameId) cancelAnimationFrame(frameId);
    });
    animationFramesRef.current = {};

    const updateDeliveryMarkers = () => {
      if (!map.isStyleLoaded()) {
        map.once('load', updateDeliveryMarkers);
        return;
      }

      deliveries
        .filter((d) => d?.routeCoordinates && Array.isArray(d.routeCoordinates) && d.routeCoordinates.length > 0)
        .forEach((delivery) => {
          console.log('🎨 [MainDeliveryMapLibre] Procesando entrega para animación:', delivery.id);
          
          const routeCoordinates = delivery.routeCoordinates.map(coord => {
            if (Array.isArray(coord) && coord.length >= 2) {
              return [Number(coord[1]), Number(coord[0])]; // [lng, lat]
            }
            return coord;
          });

          console.log('📍 [MainDeliveryMapLibre] Coordenadas de ruta:', routeCoordinates.length, 'puntos');

          // Usar el progreso real de la entrega si está disponible
          const progress = Math.min(100, Math.max(0, delivery.progress || 0));
          const totalPoints = routeCoordinates.length;
          
          // Calcular índice actual basado en el progreso
          const currentIndex = Math.min(
            totalPoints - 1,
            Math.floor((progress / 100) * (totalPoints - 1))
          );

          // Calcular duración total (en segundos) para animación suave
          // estimatedTime viene en minutos, convertir a segundos
          const durationSeconds = delivery.estimatedTime ? delivery.estimatedTime * 60 : 45;
          const totalDurationMs = durationSeconds * 1000;

          // Crear marcador para esta entrega con animación
          const markerElement = document.createElement('div');
          markerElement.className = 'delivery-marker-animated';
          markerElement.innerHTML = '🚚';
          markerElement.style.cssText = `
            width: 35px;
            height: 35px;
            font-size: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: transform 0.3s ease;
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
          `;

          // Agregar efecto de pulso
          markerElement.addEventListener('mouseenter', () => {
            markerElement.style.transform = 'scale(1.2)';
          });
          markerElement.addEventListener('mouseleave', () => {
            markerElement.style.transform = 'scale(1)';
          });

          const marker = new maplibregl.Marker({
            element: markerElement,
            anchor: 'center',
          })
            .setLngLat(routeCoordinates[currentIndex] || routeCoordinates[0])
            .setPopup(
              new maplibregl.Popup({
                closeButton: false,
                offset: 12,
              }).setHTML(`
                <div style="min-width:140px; text-align: center;">
                  <strong>🚚 En camino</strong><br/>
                  Compra #${delivery.compraId || 'N/A'}<br/>
                  Cliente: ${delivery.customer || 'N/A'}<br/>
                  Progreso: ${Math.round(progress)}%<br/>
                  Tiempo estimado: ${delivery.estimatedTime || 0} min
                </div>
              `)
            )
            .addTo(map);

          deliveryMarkersRef.current.push(marker);

          // Iniciar animación suave que se actualiza con el progreso real
          const startTime = performance.now();
          let lastIndex = currentIndex;
          let lastProgress = progress;
          
          // Crear referencia para almacenar el progreso actualizado
          const progressRef = { value: progress };

          const animate = () => {
            // Buscar la entrega actualizada en el array de deliveries
            // (esto se actualizará cuando deliveries cambie y se recree el efecto)
            const currentProgress = Math.min(100, Math.max(0, progressRef.value));
            
            // Calcular índice basado en progreso
            const targetIndex = Math.min(
              totalPoints - 1,
              Math.floor((currentProgress / 100) * (totalPoints - 1))
            );
            
            // Si el índice objetivo es diferente, animar hacia él
            if (targetIndex !== lastIndex && targetIndex < routeCoordinates.length) {
              const [lng, lat] = routeCoordinates[targetIndex];
              marker.setLngLat([lng, lat]);
              lastIndex = targetIndex;
              
              // Actualizar popup con progreso actualizado
              marker.getPopup().setHTML(`
                <div style="min-width:140px; text-align: center;">
                  <strong>🚚 En camino</strong><br/>
                  Compra #${delivery.compraId || 'N/A'}<br/>
                  Cliente: ${delivery.customer || 'N/A'}<br/>
                  Progreso: ${Math.round(currentProgress)}%<br/>
                  Tiempo estimado: ${delivery.estimatedTime || 0} min
                </div>
              `);
            }
            
            // Si no hay progreso real o es 0, animar basado en tiempo transcurrido
            if (currentProgress === 0 || currentProgress === lastProgress) {
              const now = performance.now();
              const elapsed = now - startTime;
              const t = Math.min(elapsed / totalDurationMs, 1);

              const timeBasedIndex = Math.min(
                totalPoints - 1,
                Math.floor(t * (totalPoints - 1))
              );

              if (timeBasedIndex > lastIndex && timeBasedIndex < routeCoordinates.length) {
                const [lng, lat] = routeCoordinates[timeBasedIndex];
                marker.setLngLat([lng, lat]);
                lastIndex = timeBasedIndex;
                progressRef.value = (timeBasedIndex / (totalPoints - 1)) * 100;
              }
            } else {
              lastProgress = currentProgress;
            }

            // Continuar animando mientras la entrega esté activa
            if (delivery.estado === 'ACTIVE' || delivery.estado === 'IN_PROGRESS') {
              animationFramesRef.current[delivery.id] = requestAnimationFrame(animate);
            } else {
              // Si está completada, mover al final
              const [lng, lat] = routeCoordinates[totalPoints - 1];
              marker.setLngLat([lng, lat]);
              delete animationFramesRef.current[delivery.id];
            }
          };
          
          // Almacenar referencia al progreso para poder actualizarlo
          if (!animationFramesRef.current[`${delivery.id}_progress`]) {
            animationFramesRef.current[`${delivery.id}_progress`] = progressRef;
          } else {
            // Actualizar el progreso almacenado
            animationFramesRef.current[`${delivery.id}_progress`].value = progress;
          }

          animationFramesRef.current[delivery.id] = requestAnimationFrame(animate);
          console.log('✅ [MainDeliveryMapLibre] Animación iniciada para entrega:', delivery.id);
        });
    };

    updateDeliveryMarkers();

    // Actualizar progreso de animaciones existentes cuando deliveries cambia
    deliveries.forEach((delivery) => {
      const progressRef = animationFramesRef.current[`${delivery.id}_progress`];
      if (progressRef) {
        progressRef.value = Math.min(100, Math.max(0, delivery.progress || 0));
      }
    });

    return () => {
      deliveryMarkersRef.current.forEach((marker) => marker.remove());
      deliveryMarkersRef.current = [];
      Object.keys(animationFramesRef.current).forEach((key) => {
        const frameId = animationFramesRef.current[key];
        if (typeof frameId === 'number' && frameId) {
          cancelAnimationFrame(frameId);
        }
      });
      animationFramesRef.current = {};
    };
  }, [deliveries]);

  // Marcadores de tiendas (negocios) usando MapLibre Marker para popups
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Limpiar marcadores anteriores
    storeMarkersRef.current.forEach((marker) => marker.remove());
    storeMarkersRef.current = [];

    stores
      .filter((store) => store?.lat != null && store?.lng != null)
      .forEach((store) => {
        const marker = new maplibregl.Marker({
          color: '#ef4444',
          scale: 0.9,
        })
          .setLngLat([Number(store.lng), Number(store.lat)])
          .setPopup(
            new maplibregl.Popup({
              closeButton: false,
              offset: 12,
            }).setHTML(`
              <div style="min-width:140px">
                <strong>${store.name}</strong>
                ${store.tipo ? `<div class="text-muted">${store.tipo}</div>` : ''}
              </div>
            `)
          )
          .addTo(map);

        storeMarkersRef.current.push(marker);
      });

    return () => {
      storeMarkersRef.current.forEach((marker) => marker.remove());
      storeMarkersRef.current = [];
    };
  }, [stores]);

  return (
    <div style={{ position: 'relative', height: '100%', width: '100%' }}>
      <div
        ref={mapContainerRef}
        style={{ height: '100%', width: '100%' }}
      />
    </div>
  );
};

export default MainDeliveryMapLibre;


