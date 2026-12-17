export interface Point { x: number; y: number }
export interface Size { width: number; height: number }

const MAX_SCALE = 4;
// 拡大中は、画像の上下の端を操作ボタンに隠れない位置まで動かせるようにします。
const CONTROLS_HEIGHT = 72;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const screenCenter = (): Point => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

// 画面中央に置いた画像の倍率と位置を計算します。倍率 1 は画面に収まる最大の大きさです。
export class ImageZoom {

  scale = 1;
  offset: Point = { x: 0, y: 0 };
  private natural: Size = { width: 0, height: 0 };

  get fitSize(): Size {
    const { width, height } = this.natural;
    const ratio = width && height ? Math.min(window.innerWidth / width, window.innerHeight / height) : 0;
    return { width: width * ratio, height: height * ratio };
  }

  get zoomed() {
    return this.scale > 1;
  }

  get canZoomIn() {
    return this.scale < MAX_SCALE;
  }

  reset(natural = this.natural) {
    this.natural = natural;
    this.scale = 1;
    this.offset = { x: 0, y: 0 };
  }

  // from の下にある画像の位置が to に来るように、倍率を変えます。
  zoomTo(scale: number, from = screenCenter(), to = from) {
    const next = clamp(scale, 1, MAX_SCALE);
    const ratio = next / this.scale;
    const center = screenCenter();
    this.scale = next;

    const { width, height } = this.fitSize;
    const overflowX = Math.max(0, (width * next - window.innerWidth) / 2);
    const overflowY = Math.max(0, (height * next - window.innerHeight) / 2);
    const limitY = Math.min(overflowY * 2, overflowY + CONTROLS_HEIGHT);
    const x = to.x - center.x - (from.x - center.x - this.offset.x) * ratio;
    const y = to.y - center.y - (from.y - center.y - this.offset.y) * ratio;
    // -0 にならないよう 0 を足します。
    this.offset = { x: clamp(x, -overflowX, overflowX) + 0, y: clamp(y, -limitY, limitY) + 0 };
  }

  panBy(x: number, y: number) {
    const center = screenCenter();
    this.zoomTo(this.scale, center, { x: center.x + x, y: center.y + y });
  }
}
