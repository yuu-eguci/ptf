import { Component } from '@angular/core';

import { GalleryImage } from '../../gallery-item/gallery-item.component';
import artworkSizes from './artwork-sizes.json';

@Component({
  selector: 'app-v2-artworks-page',
  templateUrl: './artworks-page.component.html',
  standalone: false
})
export class V2ArtworksPageComponent {

  // 縦長と横長の絵が混ざるので、寸法は画像ごとに持ちます。
  images: GalleryImage[] = artworkSizes.map(([width, height], i) => ({
    src: `/assets/img/art-img/${i}.webp`,
    alt: `Artwork ${i + 1}`,
    width,
    height,
  }));
}
