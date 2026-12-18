import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-v2-hero-area',
  templateUrl: './hero-area.component.html',
  styleUrls: ['./hero-area.component.sass'],
  standalone: false
})
export class V2HeroAreaComponent {

  @Input() backgroundImagePath = '';
  @Input() mobileBackgroundImagePath = '';

}
