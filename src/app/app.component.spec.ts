import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterModule } from '@angular/router';
import { AppComponent } from './app.component';

@Component({ template: '', standalone: false })
class PageComponent { }

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule],
      providers: [provideRouter([
        { path: 'journey', component: PageComponent },
        { path: 'engineering', component: PageComponent },
      ])],
      declarations: [AppComponent],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  it('footer に現在の年を表示します', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const footer: HTMLElement = fixture.nativeElement.querySelector('footer');
    expect(footer.textContent).toContain(`© ${new Date().getFullYear()}`);
  });

  it('本文へのスキップリンクを先頭に置きます', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const skip: HTMLAnchorElement = fixture.nativeElement.querySelector('a.skip-link');
    expect(skip.getAttribute('href')).toBe('#main');
    expect(fixture.nativeElement.querySelector('main#main')).not.toBeNull();
  });

  it('スキップリンクは、トップへ移らず、いまのページの本文へ進みます', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    const skip = () => fixture.nativeElement.querySelector('a.skip-link').getAttribute('href');

    await router.navigateByUrl('/journey#main');
    fixture.detectChanges();
    expect(skip()).toBe('/journey#main');

    await router.navigateByUrl('/engineering?x=1');
    fixture.detectChanges();
    expect(skip()).toBe('/engineering#main');
  });

  it('全ページに「トップへ戻る」ボタンを置きます', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-back-to-top')).not.toBeNull();
  });

  it('フッターには著作権の表示だけを置き、テンプレートのクレジットは出しません', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const footer: HTMLElement = fixture.nativeElement.querySelector('footer');
    expect(footer.textContent.trim()).toBe(`© ${new Date().getFullYear()} Yuu Eguci. All rights reserved.`);
    expect(footer.querySelector('a')).toBeNull();
  });
});
