import { Component, ElementRef, HostListener, Input, ViewChild } from '@angular/core';

@Component({
  selector: 'app-header-area',
  templateUrl: './header-area.component.html',
  styleUrls: ['./header-area.component.sass'],
  standalone: false
})
export class HeaderAreaComponent {

  @Input() currentPage = '';
  @ViewChild('menu', { static: true }) private menu: ElementRef<HTMLDialogElement>;

  navItems = [
    { page: 'index', path: '/', label: 'Index' },
    { page: 'engineering', path: '/engineering', label: 'Engineering' },
    { page: 'artworks', path: '/artworks', label: 'Artworks' },
    { page: 'journey', path: '/journey', label: 'Journey' },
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
