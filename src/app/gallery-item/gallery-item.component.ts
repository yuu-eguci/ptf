import { Component, Input } from '@angular/core';

import { ViewerImage } from '../image-viewer/image-viewer.component';

// 一覧に並べる画像です。読み込み前でも縦横比が決まるよう、寸法 (px) を持ちます。
export interface GalleryImage extends ViewerImage {
  width: number;
  height: number;
}

@Component({
  selector: 'app-gallery-item',
  templateUrl: './gallery-item.component.html',
  styleUrls: ['./gallery-item.component.sass'],
  standalone: false
})
export class GalleryItemComponent {
  @Input() imgUrl = '';
  @Input() imgAlt = '';
  @Input() imgWidth: number;
  @Input() imgHeight: number;
}
