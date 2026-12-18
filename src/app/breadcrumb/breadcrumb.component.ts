import { Component, Input } from '@angular/core';

// 詳細ページの先頭です。ページ見出し、Index へ戻るパンくず、トップの同じセクションと同じ画像を出します。
@Component({
  selector: 'app-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.sass'],
  standalone: false
})
export class BreadcrumbComponent {
  @Input() currentPageTitle = '';
  @Input() backgroundImagePath = '';
}
