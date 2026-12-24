import { ImageZoom } from './image-zoom';

describe('ImageZoom', () => {
  let zoom: ImageZoom;

  beforeEach(() => {
    vi.stubGlobal('innerWidth', 1000);
    vi.stubGlobal('innerHeight', 600);
    zoom = new ImageZoom();
    zoom.reset({ width: 600, height: 450 });
  });

  afterEach(() => vi.unstubAllGlobals());

  // 画面上の点が、画像の中心から見てどの位置にあるかを返します。
  const imagePointAt = (x: number, y: number) => ({
    x: (x - 500 - zoom.offset.x) / zoom.scale,
    y: (y - 300 - zoom.offset.y) / zoom.scale,
  });

  it('縦横比を保って、画面に収まる最大の大きさにします', () => {
    expect(zoom.fitSize).toEqual({ width: 800, height: 600 });
    vi.stubGlobal('innerWidth', 400);
    expect(zoom.fitSize).toEqual({ width: 400, height: 300 });
  });

  it('縦長の画像は高さで画面に合わせ、拡大しても画面からはみ出す向きにだけ動かせます', () => {
    zoom.reset({ width: 314, height: 446 });
    expect(zoom.fitSize.height).toBe(600);
    expect(zoom.fitSize.width).toBeCloseTo(422.4, 1);

    zoom.zoomTo(2);
    zoom.panBy(300, -1000);
    // 幅は 845px で画面 (1000px) に収まるので、横には動かしません。
    expect(zoom.offset.x).toBe(0);
    // 縦は、はみ出した 300px に、操作ボタンの高さ (72px) を足した分まで動かせます。
    expect(zoom.offset.y).toBe(-372);
  });

  it('指定した点の下にある画像の位置を保って拡大します', () => {
    const before = imagePointAt(600, 350);
    zoom.zoomTo(2, { x: 600, y: 350 });
    expect(zoom.scale).toBe(2);
    expect(imagePointAt(600, 350).x).toBeCloseTo(before.x);
    expect(imagePointAt(600, 350).y).toBeCloseTo(before.y);
  });

  it('倍率を 1 倍から 4 倍までに収めます', () => {
    zoom.zoomTo(100);
    expect(zoom.scale).toBe(4);
    expect(zoom.canZoomIn).toBe(false);
    zoom.zoomTo(0.1);
    expect(zoom.scale).toBe(1);
    expect(zoom.zoomed).toBe(false);
    expect(zoom.offset).toEqual({ x: 0, y: 0 });
  });

  it('画像の端を大きく越えて移動しません', () => {
    zoom.panBy(50, 50);
    expect(zoom.offset).toEqual({ x: 0, y: 0 });

    zoom.zoomTo(2);
    zoom.panBy(9999, 9999);
    // 横は画像の端まで、縦は操作ボタンに隠れないよう 72px 余分に動かせます。
    expect(zoom.offset).toEqual({ x: 300, y: 372 });
    zoom.panBy(-9999, -9999);
    expect(zoom.offset).toEqual({ x: -300, y: -372 });
  });

  it('画面の大きさが変わったら、位置を範囲内に収め直します', () => {
    zoom.zoomTo(2);
    zoom.panBy(300, 0);
    vi.stubGlobal('innerWidth', 1600);
    zoom.panBy(0, 0);
    expect(zoom.offset.x).toBe(0);
  });
});
