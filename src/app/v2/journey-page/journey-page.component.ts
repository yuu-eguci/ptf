import { Component } from '@angular/core';

import { GalleryImage } from '../../gallery-item/gallery-item.component';

const PHOTO_COUNT = 20;

@Component({
  selector: 'app-v2-journey-page',
  templateUrl: './journey-page.component.html',
  standalone: false
})
export class V2JourneyPageComponent {

  // 写真はどれも 600x450 です。
  images: GalleryImage[] = Array.from({ length: PHOTO_COUNT }, (_, i) => ({
    src: `/assets/img/journey-img/${i}.webp`,
    alt: `Journey photo ${i + 1}`,
    width: 600,
    height: 450,
  }));
}
