import { Component } from '@angular/core';

import { ArtworksPageComponent } from '../../artworks-page/artworks-page.component';

// 中身 (画像の一覧など) は v1 のページと共通にし、見た目だけを v2 のテンプレートで描きます。
@Component({
  selector: 'app-v2-artworks-page',
  templateUrl: './artworks-page.component.html',
  standalone: false
})
export class V2ArtworksPageComponent extends ArtworksPageComponent {
}
