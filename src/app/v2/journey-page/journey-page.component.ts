import { Component } from '@angular/core';

import { JourneyPageComponent } from '../../journey-page/journey-page.component';

// 中身 (画像の一覧など) は v1 のページと共通にし、見た目だけを v2 のテンプレートで描きます。
@Component({
  selector: 'app-v2-journey-page',
  templateUrl: './journey-page.component.html',
  standalone: false
})
export class V2JourneyPageComponent extends JourneyPageComponent {
}
