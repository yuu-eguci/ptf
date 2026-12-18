import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-index-item',
  templateUrl: './index-item.component.html',
  styleUrls: ['./index-item.component.sass'],
  standalone: false
})
export class IndexItemComponent {
  @Input() number = '';
  @Input() headingId = '';
  @Input() contentTitle = '';
  @Input() contentDescription = '';
  @Input() contentUrl = '';
  @Input() imageUrl = '';
}
