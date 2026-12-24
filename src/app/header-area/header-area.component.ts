import { Component, HostListener, Input, OnInit } from '@angular/core';

// classy-nav の breakpoint と同じ値です。これ以下の幅でハンバーガーメニューになります。
const BREAKPOINT = 991;

@Component({
  selector: 'app-header-area',
  templateUrl: './header-area.component.html',
  styleUrls: ['./header-area.component.sass'],
  standalone: false
})
export class HeaderAreaComponent implements OnInit {

  @Input() currentPage = '';

  navItems = [
    { page: 'index', path: '/v1', label: 'Index', icon: 'fas fa-home' },
    { page: 'engineering', path: '/v1/engineering', label: 'Engineering', icon: 'fas fa-code' },
    { page: 'artworks', path: '/v1/artworks', label: 'Artworks', icon: 'fas fa-palette' },
    { page: 'journey', path: '/v1/journey', label: 'Journey', icon: 'fas fa-motorcycle' },
    // メインの新しいデザインのサイト (/) への入り口です。
    { page: 'v2', path: '/', label: 'v2', icon: '' },
  ];

  menuOpen = false;
  isMobile = false;
  scrolled = false;

  ngOnInit() {
    this.onResize();
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }

  @HostListener('window:resize')
  onResize() {
    this.isMobile = window.innerWidth <= BREAKPOINT;
    if (!this.isMobile) {
      this.menuOpen = false;
    }
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled = window.scrollY > 0;
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeMenu();
  }
}
