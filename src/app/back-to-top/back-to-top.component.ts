import { Component, HostListener } from '@angular/core';

// これより下へスクロールしたらボタンを出します。
const SHOW_AFTER = 300;

@Component({
  selector: 'app-back-to-top',
  templateUrl: './back-to-top.component.html',
  styleUrls: ['./back-to-top.component.sass'],
  standalone: false
})
export class BackToTopComponent {

  visible = false;

  @HostListener('window:scroll')
  onScroll() {
    this.visible = window.scrollY > SHOW_AFTER;
  }

  scrollToTop() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
}
