import { Component, ViewChild } from '@angular/core';

import { ImageViewerComponent, ViewerImage } from '../image-viewer/image-viewer.component';

const ARTWORK_COUNT = 56;

@Component({
  selector: 'app-artworks-page',
  templateUrl: './artworks-page.component.html',
  styleUrls: ['./artworks-page.component.sass'],
  standalone: false
})
export class ArtworksPageComponent {

  @ViewChild(ImageViewerComponent) private viewer: ImageViewerComponent;

  images: ViewerImage[] = Array.from({ length: ARTWORK_COUNT }, (_, i) => ({
    src: `/assets/img/art-img/${i}.webp`,
    alt: `Artwork ${i + 1}`,
  }));

  openViewer(event: MouseEvent, index: number) {
    // 新しいタブやウィンドウで開く操作は、リンクとしての動作に任せます。
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.viewer.open(index, (event.target as Element).closest('a'));
  }
}
