import { Component } from '@angular/core';

import { EngineeringPageComponent } from '../../engineering-page/engineering-page.component';

// 中身 (画像の一覧など) は v1 のページと共通にし、見た目だけを v2 のテンプレートで描きます。
@Component({
  selector: 'app-v2-engineering-page',
  templateUrl: './engineering-page.component.html',
  standalone: false
})
export class V2EngineeringPageComponent extends EngineeringPageComponent {
}
