import { Component } from '@angular/core';

@Component({
  selector: 'app-main-map',
  imports: [],
  template: `
    <div class="main-map-container">
      <p>Main Map Component - Fullscreen map container</p>
    </div>
  `,
  styles: [`
    .main-map-container {
      width: 100%;
      height: 100%;
      min-height: 100vh;
    }
  `]
})
export class MainMapComponent {

}
