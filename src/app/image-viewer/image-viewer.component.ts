import { Component, ElementRef, HostListener, Input, signal, ViewChild } from '@angular/core';

import { ImageZoom, Point } from './image-zoom';

export interface ViewerImage {
  src: string;
  alt: string;
}

const ZOOM_STEP = 1.25;
const DOUBLE_TAP_SCALE = 2.5;
const PAN_STEP = 48;
// 指の小さなぶれをタップとして扱う距離と、ダブルタップとみなす間隔です。
const TAP_DISTANCE = 10;
const DOUBLE_TAP_DISTANCE = 30;
const TAP_TIME = 300;

const pointOf = (event: MouseEvent): Point => ({ x: event.clientX, y: event.clientY });
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

@Component({
  selector: 'app-image-viewer',
  templateUrl: './image-viewer.component.html',
  styleUrls: ['./image-viewer.component.sass'],
  standalone: false
})
export class ImageViewerComponent {

  @Input() images: ViewerImage[] = [];
  @ViewChild('dialog', { static: true }) private dialog: ElementRef<HTMLDialogElement>;

  // 親から open() で変わるので、表示に反映されるよう signal にします。
  readonly index = signal(-1);
  status: 'loading' | 'loaded' | 'error' = 'loading';
  readonly zoom = new ImageZoom();

  private trigger: HTMLElement;
  private readonly pointers = new Map<number, Point>();
  private tapStart: { at: Point; time: number; outside: boolean } | null = null;
  private lastTap: { at: Point; time: number } | null = null;
  private tappedOutside = false;
  private gestureStartScale = 1;

  get image(): ViewerImage | undefined {
    return this.images[this.index()];
  }

  get transform() {
    const { scale, offset } = this.zoom;
    return `translate(${offset.x}px, ${offset.y}px) scale(${scale})`;
  }

  open(index: number, trigger: HTMLElement) {
    this.trigger = trigger;
    this.show(index);
    this.dialog.nativeElement.showModal();
  }

  // 画像へのリンクのクリックで開きます。新しいタブやウィンドウで開く操作は、リンクとしての動作に任せます。
  openFromClick(event: MouseEvent, index: number) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.open(index, (event.target as Element).closest('a'));
  }

  close() {
    this.dialog.nativeElement.close();
  }

  onClose() {
    this.index.set(-1);
    this.pointers.clear();
    this.tapStart = this.lastTap = null;
    this.trigger.focus({ preventScroll: true });
  }

  move(step: number) {
    this.show((this.index() + step + this.images.length) % this.images.length);
  }

  onLoad(event: Event) {
    const { naturalWidth, naturalHeight } = event.target as HTMLImageElement;
    this.zoom.reset({ width: naturalWidth, height: naturalHeight });
    this.status = 'loaded';
  }

  zoomIn() {
    this.zoomTo(this.zoom.scale * ZOOM_STEP);
  }

  zoomOut() {
    this.zoomTo(this.zoom.scale / ZOOM_STEP);
  }

  onWheel(event: WheelEvent) {
    event.preventDefault();
    // トラックパッドのピンチは ctrlKey 付きの小さな wheel として届くので、指の動きに合わせます。
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 0.05 : 0.002;
    const amount = event.ctrlKey ? Math.max(-0.25, Math.min(0.25, event.deltaY * 0.01)) : event.deltaY * unit;
    this.zoomTo(this.zoom.scale * Math.exp(-amount), pointOf(event));
  }

  onPointerDown(event: PointerEvent) {
    const dialog = this.dialog.nativeElement;
    const outside = event.target === dialog;
    this.tappedOutside = false;
    if (event.button !== 0 || this.pointers.size >= 2 || !(outside || event.target instanceof HTMLImageElement)) {
      return;
    }
    const at = pointOf(event);
    this.pointers.set(event.pointerId, at);
    dialog.setPointerCapture?.(event.pointerId);
    this.tapStart = this.pointers.size === 1 ? { at, time: performance.now(), outside } : null;
    if (!this.tapStart) {
      this.lastTap = null;
    }
  }

  onPointerMove(event: PointerEvent) {
    const before = this.pointers.get(event.pointerId);
    if (!before) {
      return;
    }
    const after = pointOf(event);
    const other = [...this.pointers].find(([id]) => id !== event.pointerId)?.[1];
    this.pointers.set(event.pointerId, after);
    if (this.tapStart && distance(after, this.tapStart.at) > TAP_DISTANCE) {
      this.tapStart = this.lastTap = null;
    }
    if (other) {
      const ratio = distance(after, other) / Math.max(1, distance(before, other));
      this.zoomTo(this.zoom.scale * ratio, midpoint(before, other), midpoint(after, other));
    } else {
      this.zoomTo(this.zoom.scale, before, after);
    }
  }

  onPointerEnd(event: PointerEvent) {
    if (!this.pointers.delete(event.pointerId)) {
      return;
    }
    const start = this.tapStart;
    const tap = { at: pointOf(event), time: performance.now() };
    this.tapStart = null;
    if (event.type !== 'pointerup' || !start || tap.time - start.time > TAP_TIME) {
      this.lastTap = null;
    } else if (start.outside) {
      this.tappedOutside = true;
    } else if (this.lastTap && tap.time - this.lastTap.time <= TAP_TIME
        && distance(tap.at, this.lastTap.at) <= DOUBLE_TAP_DISTANCE) {
      this.lastTap = null;
      if (this.zoom.zoomed) {
        this.zoom.reset();
      } else {
        this.zoomTo(DOUBLE_TAP_SCALE, tap.at);
      }
    } else {
      this.lastTap = tap;
    }
  }

  // pointerup で閉じると、続く click が背後の画像に届いて開き直すため、click を待って閉じます。
  onClick() {
    if (this.tappedOutside) {
      this.tappedOutside = false;
      this.close();
    }
  }

  // Safari のトラックパッドのピンチは gesture イベントで届きます。指のピンチは pointer で扱います。
  onGestureStart(event: Event) {
    event.preventDefault();
    this.gestureStartScale = this.zoom.scale;
  }

  onGestureChange(event: Event) {
    event.preventDefault();
    if (this.pointers.size === 0) {
      const gesture = event as MouseEvent & { scale: number };
      this.zoomTo(this.gestureStartScale * gesture.scale, pointOf(gesture));
    }
  }

  onKeydown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const { zoomed } = this.zoom;
    const actions: Record<string, () => void> = {
      '+': () => this.zoomIn(),
      '=': () => this.zoomIn(),
      '-': () => this.zoomOut(),
      '0': () => this.zoom.reset(),
      ArrowLeft: () => zoomed ? this.zoom.panBy(PAN_STEP, 0) : this.move(-1),
      ArrowRight: () => zoomed ? this.zoom.panBy(-PAN_STEP, 0) : this.move(1),
      ArrowUp: () => this.zoom.panBy(0, PAN_STEP),
      ArrowDown: () => this.zoom.panBy(0, -PAN_STEP),
    };
    if (Object.hasOwn(actions, event.key)) {
      event.preventDefault();
      actions[event.key]();
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.zoom.panBy(0, 0);
  }

  private show(index: number) {
    this.index.set(index);
    this.status = 'loading';
    this.zoom.reset();
  }

  private zoomTo(scale: number, from?: Point, to?: Point) {
    if (this.status === 'loaded') {
      this.zoom.zoomTo(scale, from, to);
    }
  }
}
