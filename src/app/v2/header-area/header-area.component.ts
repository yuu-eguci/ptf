import { Component, ElementRef, HostListener, Input, ViewChild } from '@angular/core';

@Component({
  selector: 'app-v2-header-area',
  templateUrl: './header-area.component.html',
  standalone: false
})
export class V2HeaderAreaComponent {

  @Input() currentPage = '';
  @ViewChild('menu', { static: true }) private menu: ElementRef<HTMLDialogElement>;

  navItems = [
    // v2 の中だけを行き来します。v1 へのリンクは置きません。
    { page: 'index', path: '/v2', label: 'Index' },
    { page: 'artworks', path: '/v2/artworks', label: 'Artworks' },
    { page: 'journey', path: '/v2/journey', label: 'Journey' },
    { page: 'engineering', path: '/v2/engineering', label: 'Engineering' },
  ];

  menuOpen = false;
  scrolled = false;

  // メニューは全画面の dialog で開きます。開いている間は背後を操作できず、Esc キーで閉じられます。
  openMenu() {
    this.menu.nativeElement.showModal();
    this.menuOpen = true;
  }

  closeMenu() {
    if (this.menuOpen) {
      this.menu.nativeElement.close();
    }
  }

  // Esc キーで閉じたときも、ここで閉じた状態に戻します。
  onMenuClose() {
    this.menuOpen = false;
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled = window.scrollY > 0;
  }
}
