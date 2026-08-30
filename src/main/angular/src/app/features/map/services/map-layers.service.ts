import { Injectable } from '@angular/core';

export interface MapLayer {
  id: string;
  name: string;
  visible: boolean;
  source?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MapLayersService {
  private layers: MapLayer[] = [
    { id: 'stores', name: 'Stores', visible: true },
    { id: 'delivery-zones', name: 'Delivery Zones', visible: false },
    { id: 'traffic', name: 'Traffic', visible: false }
  ];

  getLayers(): MapLayer[] {
    return [...this.layers];
  }

  getVisibleLayers(): MapLayer[] {
    return this.layers.filter(l => l.visible);
  }

  setLayerVisibility(layerId: string, visible: boolean): void {
    const layer = this.layers.find(l => l.id === layerId);
    if (layer) {
      layer.visible = visible;
    }
  }
}
