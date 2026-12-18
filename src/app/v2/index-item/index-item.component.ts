import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-v2-index-item',
  templateUrl: './index-item.component.html',
  styleUrls: ['./index-item.component.sass'],
  standalone: false
})
export class V2IndexItemComponent {
  @Input() number = '';
  @Input() headingId = '';
  @Input() contentTitle = '';
  @Input() contentDescription = '';
  @Input() contentUrl = '';
  @Input() imageUrl = '';
}
