import { Component } from '@angular/core';

import { ViewerImage } from '../image-viewer/image-viewer.component';

const ARTWORK_COUNT = 56;

@Component({
  selector: 'app-artworks-page',
  templateUrl: './artworks-page.component.html',
  styleUrls: ['./artworks-page.component.sass'],
  standalone: false
})
export class ArtworksPageComponent {

  images: ViewerImage[] = Array.from({ length: ARTWORK_COUNT }, (_, i) => ({
    src: `/assets/img/art-img/${i}.webp`,
    alt: `Artwork ${i + 1}`,
  }));
}
