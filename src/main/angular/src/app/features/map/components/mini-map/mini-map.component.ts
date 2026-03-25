import { Component } from '@angular/core';

@Component({
  selector: 'app-mini-map',
  imports: [],
  template: `
    <div class="mini-map-container">
      <p>Mini Map - Aesthetic overlay</p>
    </div>
  `,
  styles: [`
    .mini-map-container {
      width: 200px;
      height: 200px;
      border-radius: 8px;
      overflow: hidden;
    }
  `]
})
export class MiniMapComponent {

}
