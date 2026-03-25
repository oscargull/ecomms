import { Injectable, signal } from '@angular/core';

export interface MapState {
  center: [number, number];
  zoom: number;
  activeLayers: string[];
}

@Injectable({
  providedIn: 'root'
})
export class MapService {
  private readonly defaultState: MapState = {
    center: [0, 0],
    zoom: 12,
    activeLayers: []
  };

  readonly state = signal<MapState>(this.defaultState);

  setCenter(center: [number, number]): void {
    this.state.update(s => ({ ...s, center }));
  }

  setZoom(zoom: number): void {
    this.state.update(s => ({ ...s, zoom }));
  }

  toggleLayer(layerId: string): void {
    this.state.update(s => ({
      ...s,
      activeLayers: s.activeLayers.includes(layerId)
        ? s.activeLayers.filter(l => l !== layerId)
        : [...s.activeLayers, layerId]
    }));
  }
}
