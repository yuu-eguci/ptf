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
        { path: 'engineering', component: PageComponent },
        { path: 'v2/journey', component: PageComponent },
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

  it('v2 のページでは、スキップリンクで v1 へ移らず、同じページの本文へ進みます', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    const skip = () => fixture.nativeElement.querySelector('a.skip-link').getAttribute('href');

    await router.navigateByUrl('/v2/journey#main');
    fixture.detectChanges();
    expect(skip()).toBe('/v2/journey#main');

    await router.navigateByUrl('/engineering');
    fixture.detectChanges();
    expect(skip()).toBe('#main');
  });

  it('全ページに「トップへ戻る」ボタンを置きます', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-back-to-top')).not.toBeNull();
  });

  it('外部リンクは新しいタブで安全に開きます', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const external: HTMLAnchorElement = fixture.nativeElement.querySelector('footer a[href^="https://colorlib.com"]');
    expect(external.target).toBe('_blank');
    expect(external.rel).toContain('noopener');
  });
});
