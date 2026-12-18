import { Component } from '@angular/core';

import { ViewerImage } from '../image-viewer/image-viewer.component';

const PHOTO_COUNT = 20;

@Component({
  selector: 'app-journey-page',
  templateUrl: './journey-page.component.html',
  styleUrls: ['./journey-page.component.sass'],
  standalone: false
})
export class JourneyPageComponent {

  images: ViewerImage[] = Array.from({ length: PHOTO_COUNT }, (_, i) => ({
    src: `/assets/img/journey-img/${i}.webp`,
    alt: `Journey photo ${i + 1}`,
  }));
}
