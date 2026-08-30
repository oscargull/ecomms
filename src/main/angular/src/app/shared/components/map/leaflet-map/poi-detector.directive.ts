import { Directive, output, inject, NgZone, OnDestroy } from '@angular/core';
import { PoiDetectionService, PoiResult } from '../../../../features/map/services/poi-detection.service';

@Directive({
  selector: '[appPoiDetector]',
})
export class PoiDetectorDirective implements OnDestroy {
  poiDetected = output<PoiResult>();
  poiDismissed = output<void>();

  private map: any = null;
  private hasActivePopup = false;
  private clickHandler: any = null;

  private poiService = inject(PoiDetectionService);
  private ngZone = inject(NgZone);

  /** Called by parent after map is ready */
  init(map: any): void {
    this.map = map;

    this.clickHandler = (e: any) => {
      if (this.hasActivePopup) {
        this.hasActivePopup = false;
        this.ngZone.run(() => this.poiDismissed.emit());
        return;
      }

      const { lat, lng } = e.latlng;
      this.ngZone.run(() => {
        this.poiService.detectPOI(lat, lng).subscribe(poi => {
          if (poi) {
            this.hasActivePopup = true;
            this.poiDetected.emit(poi);
          }
        });
      });
    };

    this.map.on('click', this.clickHandler);
  }

  dismiss(): void {
    this.hasActivePopup = false;
  }

  ngOnDestroy(): void {
    if (this.map && this.clickHandler) {
      this.map.off('click', this.clickHandler);
    }
  }
}
