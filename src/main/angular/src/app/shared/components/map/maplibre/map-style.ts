import type { StyleSpecification } from 'maplibre-gl';

/**
 * E-COMMS map look: OpenFreeMap's dark style, recoloured so the street grid reads,
 * labels are fewer and lighter, water is blue-grey and buildings extrude when tilted.
 * Used in both app colour modes: the map stays dark, the chrome around it changes.
 */
export const BASE_STYLE = 'https://tiles.openfreemap.org/styles/dark';

const PAINT: Record<string, Record<string, unknown>> = {
  background: { 'background-color': '#121212' },
  water: { 'fill-color': '#0f1a1e' },
  waterway: { 'line-color': '#16262b' },
  water_name: { 'text-color': '#5f7c86', 'text-halo-color': '#0f1a1e' },
  landuse_residential: { 'fill-color': '#151515' },
  landcover_wood: { 'fill-color': '#171a17' },
  landuse_park: { 'fill-color': '#171a17' },
  highway_path: { 'line-color': '#242424' },
  highway_minor: { 'line-color': '#2b2b2b' },
  highway_major_casing: { 'line-color': '#3a3a3a' },
  highway_major_inner: { 'line-color': '#303030' },
  highway_major_subtle: { 'line-color': '#333333' },
  highway_motorway_casing: { 'line-color': '#444444' },
  highway_motorway_inner: { 'line-color': '#383838' },
  highway_motorway_subtle: { 'line-color': '#333333' },
  railway: { 'line-color': '#2a2a2a' },
  railway_minor: { 'line-color': '#2a2a2a' },
  railway_transit: { 'line-color': '#2a2a2a' },
  railway_dashline: { 'line-color': '#121212' },
  railway_minor_dashline: { 'line-color': '#121212' },
  railway_transit_dashline: { 'line-color': '#121212' },
  highway_name_other: { 'text-color': '#9a9890', 'text-halo-color': '#121212' },
  highway_name_motorway: { 'text-color': '#b8b5ad' },
};
const PLACE_LABEL = { 'text-color': '#c9c6be', 'text-halo-color': '#121212' };
const HIDDEN = new Set(['road_oneway', 'road_oneway_opposite']);
const MINZOOM: Record<string, number> = { highway_name_other: 15 }; // only main streets named below z15

let cached: Promise<StyleSpecification> | null = null;

export function loadMapStyle(): Promise<StyleSpecification> {
  cached ??= fetch(BASE_STYLE)
    .then(response => {
      if (!response.ok) throw new Error(`Map style ${response.status}`);
      return response.json() as Promise<StyleSpecification>;
    })
    .then(recolour)
    .catch(error => {
      cached = null; // let the next map retry
      throw error;
    });
  return cached;
}

export function recolour(style: StyleSpecification): StyleSpecification {
  const layers = style.layers.flatMap(layer => {
    if (HIDDEN.has(layer.id)) return [];
    if (layer.id === 'building' && 'source' in layer) {
      // Flat fill → extrusion: flat from above, blocks when the map is pitched.
      return [
        {
          id: 'building-3d',
          type: 'fill-extrusion' as const,
          source: layer.source,
          'source-layer': 'building',
          minzoom: 14,
          paint: {
            'fill-extrusion-color': '#1e1e1e',
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': 0.9,
          },
        },
      ];
    }
    const paint = layer.id.startsWith('place_') ? PLACE_LABEL : PAINT[layer.id];
    const next = paint ? { ...layer, paint: { ...('paint' in layer ? layer.paint : {}), ...paint } } : layer;
    return [MINZOOM[layer.id] ? { ...next, minzoom: MINZOOM[layer.id] } : next];
  });
  return { ...style, layers: layers as StyleSpecification['layers'] };
}
