import { Component, Input } from '@angular/core';

// 詳細ページの先頭です。ページ見出し、Index へ戻るパンくず、トップの同じセクションと同じ画像を出します。
@Component({
  selector: 'app-v2-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.sass'],
  standalone: false
})
export class V2BreadcrumbComponent {
  @Input() currentPageTitle = '';
  @Input() backgroundImagePath = '';
}
