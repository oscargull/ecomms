import { Component } from '@angular/core';

@Component({
  selector: 'app-stats-map-3d',
  imports: [],
  template: `
    <div class="stats-map-container">
      <p>3D Stats Map - MapGL visualization</p>
    </div>
  `,
  styles: [`
    .stats-map-container {
      width: 100%;
      height: 500px;
    }
  `]
})
export class StatsMap3dComponent {

}
