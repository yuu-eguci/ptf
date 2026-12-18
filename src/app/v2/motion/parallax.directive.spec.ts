import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FINE_POINTER, REDUCED_MOTION } from './motion';
import { MAX_SHIFT, ParallaxDirective } from './parallax.directive';
import { FakeFrames, FakeIntersectionObserver, stubMedia } from './testing';

@Component({
  template: `
    <section appParallax>
      <div class="near" data-depth="1"></div>
      <div class="far" data-depth="0.5"></div>
    </section>
  `,
  standalone: false
})
class HostComponent {}

describe('ParallaxDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let frames: FakeFrames;
  let near: HTMLElement;
  let far: HTMLElement;

  function create(media: Record<string, boolean> = { [FINE_POINTER]: true }) {
    stubMedia(media);
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    near = fixture.nativeElement.querySelector('.near');
    far = fixture.nativeElement.querySelector('.far');
  }

  function show(visible = true) {
    const observer = FakeIntersectionObserver.instances.at(-1);
    observer.emit(fixture.nativeElement.querySelector('section'), visible);
  }

  // 画面の右端・上下中央へカーソルを動かします。
  function pointAtRightEdge() {
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: window.innerWidth, clientY: window.innerHeight / 2 }));
  }

  const shiftOf = (element: HTMLElement) => parseFloat(element.style.getPropertyValue('--parallax-x') || '0');

  beforeEach(async () => {
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    frames = new FakeFrames();
    frames.install();
    await TestBed.configureTestingModule({
      declarations: [HostComponent, ParallaxDirective],
    }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('カーソルの位置へ、減衰をかけて少しずつ近づきます', () => {
    create();
    show();
    pointAtRightEdge();

    frames.step();
    frames.step();
    const first = shiftOf(near);
    frames.step();
    const second = shiftOf(near);

    // カーソルと反対の向きへ、奥の層ほど小さくずらします。
    expect(first).toBeLessThan(0);
    expect(second).toBeLessThan(first);
    expect(second).toBeGreaterThan(-MAX_SHIFT);
    expect(shiftOf(far)).toBeCloseTo(second / 2, 1);
  });

  it('カーソルが止まると目標の位置で落ち着き、フレームの要求をやめます', () => {
    create();
    show();
    pointAtRightEdge();

    frames.settle();

    expect(frames.pending).toBe(0);
    expect(shiftOf(near)).toBe(-MAX_SHIFT);
    expect(shiftOf(far)).toBe(-MAX_SHIFT / 2);
  });

  it('カーソルが画面の外へ出ると、中央へ戻ります', () => {
    create();
    show();
    pointAtRightEdge();
    frames.settle();

    window.dispatchEvent(new MouseEvent('pointerout', { relatedTarget: null }));
    frames.settle();

    expect(shiftOf(near)).toBe(0);
  });

  it('画面に見えていないときは動かさず、見えなくなったらフレームを止めます', () => {
    create();
    pointAtRightEdge();
    expect(frames.pending).toBe(0);

    show();
    pointAtRightEdge();
    expect(frames.pending).toBe(1);

    show(false);
    expect(frames.pending).toBe(0);
    expect(frames.cancelled).toBe(1);
  });

  it.each([
    { label: '視差効果を減らす設定', media: { [FINE_POINTER]: true, [REDUCED_MOTION]: true } },
    { label: 'タッチ操作だけの端末', media: { [FINE_POINTER]: false } },
  ])('$label では動かしません', ({ media }) => {
    create(media);
    expect(FakeIntersectionObserver.instances.length).toBe(0);

    pointAtRightEdge();

    expect(frames.pending).toBe(0);
    expect(near.style.getPropertyValue('--parallax-x')).toBe('');
  });

  it('ページから外すと、監視とフレームを片付けます', () => {
    create();
    show();
    pointAtRightEdge();
    const observer = FakeIntersectionObserver.instances.at(-1);

    fixture.destroy();

    expect(observer.disconnected).toBe(true);
    expect(frames.pending).toBe(0);
    pointAtRightEdge();
    expect(frames.pending).toBe(0);
  });
});
