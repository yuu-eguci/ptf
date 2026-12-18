import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImageViewerComponent } from './image-viewer.component';

describe('ImageViewerComponent', () => {
  let fixture: ComponentFixture<ImageViewerComponent>;
  let dialog: HTMLDialogElement;
  let trigger: HTMLAnchorElement;

  const image = () => dialog.querySelector('img');
  const button = (label: string) => dialog.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);
  const scale = () => Number(image().style.transform.match(/scale\((.+)\)/)[1]);
  const click = (label: string) => {
    button(label).click();
    fixture.detectChanges();
  };
  const key = (name: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });
    dialog.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };
  const pointer = (type: string, target: Element, x: number, y: number, pointerId = 1) => {
    target.dispatchEvent(new PointerEvent(type, { pointerId, button: 0, clientX: x, clientY: y, bubbles: true }));
    fixture.detectChanges();
  };
  const tap = (target: Element, x: number, y: number) => {
    pointer('pointerdown', target, x, y);
    pointer('pointerup', target, x, y);
    // ポインターを dialog が捕捉するので、click の対象は常に dialog になります。
    dialog.dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true }));
    fixture.detectChanges();
  };
  const load = () => {
    Object.defineProperties(image(), {
      naturalWidth: { value: 600, configurable: true },
      naturalHeight: { value: 450, configurable: true },
    });
    image().dispatchEvent(new Event('load'));
    fixture.detectChanges();
  };
  const open = (index: number) => {
    fixture.componentInstance.open(index, trigger);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    vi.stubGlobal('innerWidth', 1000);
    vi.stubGlobal('innerHeight', 600);
    await TestBed.configureTestingModule({ declarations: [ImageViewerComponent] }).compileComponents();
    fixture = TestBed.createComponent(ImageViewerComponent);
    fixture.componentInstance.images = [1, 2, 3].map(n => ({ src: `/${n}.webp`, alt: `Artwork ${n}` }));
    fixture.detectChanges();
    dialog = fixture.nativeElement.querySelector('dialog');
    // jsdom にない dialog の動きを補います。
    dialog.showModal = () => dialog.setAttribute('open', '');
    dialog.close = () => {
      dialog.removeAttribute('open');
      dialog.dispatchEvent(new Event('close'));
    };
    trigger = document.createElement('a');
    trigger.href = '/1.webp';
    document.body.append(trigger);
  });

  afterEach(() => {
    trigger.remove();
    vi.unstubAllGlobals();
  });

  it('選んだ画像を、画面に収まる大きさで開きます', () => {
    expect(image()).toBeNull();
    open(1);
    load();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(image().getAttribute('src')).toBe('/2.webp');
    expect(image().alt).toBe('Artwork 2');
    expect(image().style.width).toBe('800px');
    expect(image().style.height).toBe('600px');
    expect(scale()).toBe(1);
    expect(dialog.querySelector('.image-viewer__counter').textContent.trim()).toBe('2 / 3');
  });

  it('リンクのクリックでは、移動を止めて開きます', () => {
    trigger.innerHTML = '<img alt="">';
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    trigger.querySelector('img').addEventListener('click', e => fixture.componentInstance.openFromClick(e, 2));
    trigger.querySelector('img').dispatchEvent(event);
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(true);
    expect(image().getAttribute('src')).toBe('/3.webp');
    click('Close');
    expect(document.activeElement).toBe(trigger);
  });

  it.each(['ctrlKey', 'metaKey', 'shiftKey', 'altKey'])('%s 付きのクリックは、リンクとしての動作に任せます', modifier => {
    const event = new MouseEvent('click', { cancelable: true, [modifier]: true });
    fixture.componentInstance.openFromClick(event, 0);
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(false);
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('読み込み中と失敗を知らせ、ほかの画像へ移ると読み込み直します', () => {
    open(0);
    expect(dialog.querySelector('[role="status"]').textContent).toContain('Loading');
    image().dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(dialog.querySelector('[role="alert"]').textContent).toContain('could not be loaded');
    click('Next image');
    expect(dialog.querySelector('[role="alert"]')).toBeNull();
    load();
    expect(dialog.querySelector('[role="status"]')).toBeNull();
  });

  it('ボタンで拡大・縮小し、使えないボタンを示します', () => {
    open(0);
    load();
    expect(button('Zoom out').getAttribute('aria-disabled')).toBe('true');
    click('Zoom in');
    expect(scale()).toBe(1.25);
    expect(button('Zoom out').getAttribute('aria-disabled')).toBe('false');
    click('Zoom out');
    expect(scale()).toBe(1);
    key('+');
    key('+');
    click('Fit to screen');
    expect(scale()).toBe(1);
  });

  it('ホイールで拡大し、背景のスクロールを止めます', () => {
    open(0);
    load();
    const wheel = new WheelEvent('wheel', { deltaY: -100, clientX: 500, clientY: 300, bubbles: true, cancelable: true });
    image().dispatchEvent(wheel);
    fixture.detectChanges();
    expect(wheel.defaultPrevented).toBe(true);
    expect(scale()).toBeGreaterThan(1);
  });

  it('2 本の指を広げると拡大し、残した指で続けて移動できます', () => {
    open(0);
    load();
    pointer('pointerdown', image(), 450, 300, 1);
    pointer('pointerdown', image(), 550, 300, 2);
    pointer('pointermove', dialog, 650, 300, 2);
    expect(scale()).toBe(2);
    pointer('pointerup', dialog, 650, 300, 2);
    const pinched = image().style.transform;
    pointer('pointermove', dialog, 430, 300, 1);
    expect(image().style.transform).not.toBe(pinched);
    expect(scale()).toBe(2);
  });

  it('ダブルタップで拡大し、もう一度で元に戻します', () => {
    open(0);
    load();
    tap(image(), 500, 300);
    tap(image(), 500, 300);
    expect(scale()).toBe(2.5);
    tap(image(), 500, 300);
    tap(image(), 500, 300);
    expect(scale()).toBe(1);
    expect(dialog.hasAttribute('open')).toBe(true);
  });

  it('前後の画像へ移動し、端では反対側へ続き、倍率を戻します', () => {
    open(2);
    load();
    click('Zoom in');
    click('Next image');
    expect(image().getAttribute('src')).toBe('/1.webp');
    load();
    expect(scale()).toBe(1);
    click('Previous image');
    expect(image().getAttribute('src')).toBe('/3.webp');
  });

  it('左右キーは、通常は画像の移動に、拡大中は表示位置の移動に使います', () => {
    open(0);
    load();
    key('ArrowRight');
    expect(image().getAttribute('src')).toBe('/2.webp');
    load();
    key('+');
    key('+');
    const before = image().style.transform;
    expect(key('ArrowRight').defaultPrevented).toBe(true);
    expect(image().getAttribute('src')).toBe('/2.webp');
    expect(image().style.transform).not.toBe(before);
  });

  it('ブラウザのショートカットには反応しません', () => {
    open(0);
    load();
    expect(key('+', { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(key('ArrowRight', { altKey: true }).defaultPrevented).toBe(false);
    expect(scale()).toBe(1);
    expect(image().getAttribute('src')).toBe('/1.webp');
  });

  it('閉じるボタンで閉じ、開いた画像へフォーカスを戻します', () => {
    open(0);
    load();
    click('Close');
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(image()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('画像の外側のタップでは閉じ、画像のタップと外側からのドラッグでは閉じません', () => {
    open(0);
    load();
    tap(image(), 500, 300);
    expect(dialog.hasAttribute('open')).toBe(true);

    pointer('pointerdown', dialog, 20, 300);
    pointer('pointermove', dialog, 80, 300);
    pointer('pointerup', dialog, 80, 300);
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(dialog.hasAttribute('open')).toBe(true);

    tap(dialog, 20, 300);
    expect(dialog.hasAttribute('open')).toBe(false);
  });
});
