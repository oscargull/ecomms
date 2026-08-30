import { Component } from '@angular/core';

@Component({
  selector: 'app-store-selector',
  imports: [],
  template: `
    <div class="store-selector-container">
      <p>Store Selector - Pick location on map</p>
    </div>
  `,
  styles: [`
    .store-selector-container {
      width: 100%;
      height: 400px;
    }
  `]
})
export class StoreSelectorComponent {

}
