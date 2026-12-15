import { DestroyRef, Directive, inject, output } from '@angular/core';
import {
  PoiDetectionService,
  PoiResult,
} from '../../../../features/map/services/poi-detection.service';
import { MapComponent } from './map.component';

/**
 * Put inside <app-map>: a map click looks up the nearest OSM POI and emits it.
 * A click while a POI is shown dismisses it instead.
 */
@Directive({ selector: '[appPoiDetector]' })
export class PoiDetectorDirective {
  readonly poiDetected = output<PoiResult>();
  readonly poiDismissed = output<void>();

  private hasActivePoi = false;
  private readonly poiService = inject(PoiDetectionService);

  constructor() {
    const subscription = inject(MapComponent).mapClick.subscribe(({ lat, lng }) => {
      if (this.hasActivePoi) {
        this.hasActivePoi = false;
        this.poiDismissed.emit();
        return;
      }
      this.poiService.detectPOI(lat, lng).subscribe((poi) => {
        if (!poi) return;
        this.hasActivePoi = true;
        this.poiDetected.emit(poi);
      });
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  dismiss(): void {
    this.hasActivePoi = false;
  }
}
