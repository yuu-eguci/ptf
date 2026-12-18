// jsdom にない、画面やブラウザの機能をテスト用に差し替えます。

export class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  readonly targets: Element[] = [];
  disconnected = false;

  constructor(readonly callback: IntersectionObserverCallback, readonly options: IntersectionObserverInit = {}) {
    FakeIntersectionObserver.instances.push(this);
  }

  observe(target: Element) {
    this.targets.push(target);
  }

  unobserve() {
    // テストでは使いません。
  }

  disconnect() {
    this.disconnected = true;
  }

  // target が画面に入った、または出たことを知らせます。
  emit(target: Element, isIntersecting: boolean) {
    const entry = { target, isIntersecting } as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

// requestAnimationFrame を手で 1 フレームずつ進めます。
export class FakeFrames {
  private queue = new Map<number, FrameRequestCallback>();
  private nextId = 1;
  time = 0;
  cancelled = 0;

  get pending() {
    return this.queue.size;
  }

  install() {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      const id = this.nextId++;
      this.queue.set(id, callback);
      return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      if (this.queue.delete(id)) {
        this.cancelled++;
      }
    });
  }

  step(ms = 16) {
    this.time += ms;
    const callbacks = [...this.queue.values()];
    this.queue.clear();
    callbacks.forEach(callback => callback(this.time));
  }

  // 次のフレームを求められなくなるまで進めます。
  settle(limit = 1000) {
    for (let i = 0; i < limit && this.pending > 0; i++) {
      this.step();
    }
  }
}

// matchMedia の結果を、メディアクエリの文字列ごとに決めます。
export function stubMedia(matches: Record<string, boolean>) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matches[query] ?? false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}
