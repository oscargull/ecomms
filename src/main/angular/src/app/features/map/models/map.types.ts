export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapBounds {
  northEast: LatLng;
  southWest: LatLng;
}

export interface MapMarker {
  id: string;
  position: LatLng;
  title?: string;
  icon?: string;
  data?: Record<string, unknown>;
}

export interface MapConfig {
  apiKey?: string;
  defaultCenter: LatLng;
  defaultZoom: number;
  maxZoom?: number;
  minZoom?: number;
  style?: string;
}

export type MapProvider = 'google' | 'mapbox' | 'leaflet' | 'openlayers';
