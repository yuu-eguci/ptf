import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BackToTopComponent } from './back-to-top.component';

describe('BackToTopComponent', () => {
  let fixture: ComponentFixture<BackToTopComponent>;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BackToTopComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(BackToTopComponent);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function scrollTo(y: number) {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(y);
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
  }

  it('読み上げ用のラベルを持つボタンです', () => {
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Back to top');
    expect(button.querySelector('i').getAttribute('aria-hidden')).toBe('true');
  });

  it('300px を超えてスクロールしたときだけ表示します', () => {
    expect(button.classList).not.toContain('visible');
    scrollTo(300);
    expect(button.classList).not.toContain('visible');
    scrollTo(301);
    expect(button.classList).toContain('visible');
    scrollTo(0);
    expect(button.classList).not.toContain('visible');
  });

  it.each([
    { reduced: false, behavior: 'smooth' },
    { reduced: true, behavior: 'auto' },
  ])('押すとページの先頭へ戻ります (動きを減らす設定: $reduced)', ({ reduced, behavior }) => {
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    button.click();
    expect(scroll).toHaveBeenCalledWith({ top: 0, behavior });
  });
});
