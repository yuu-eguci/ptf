import { ComponentFixture } from '@angular/core/testing';

// ページの拡大リンクが、同じ順番の画像を全画面表示で開くことを確かめます。
export function expectLinksOpenViewer(fixture: ComponentFixture<unknown>, alts: string[]) {
  const root: HTMLElement = fixture.nativeElement;
  const dialog: HTMLDialogElement = root.querySelector('dialog');
  dialog.showModal = vi.fn();
  const links: HTMLAnchorElement[] = Array.from(root.querySelectorAll('a.portfolio-img'));
  expect(links.length).toBe(alts.length);

  links.forEach((link, index) => {
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.querySelector('img').dispatchEvent(click);
    fixture.detectChanges();

    const image = dialog.querySelector('img');
    expect(click.defaultPrevented).toBe(true);
    expect(image.getAttribute('src')).toBe(link.getAttribute('href'));
    expect(image.alt).toBe(alts[index]);
    expect(link.getAttribute('aria-label')).toBe(`Open ${alts[index]}`);
    expect(dialog.querySelector('.image-viewer__counter').textContent.trim()).toBe(`${index + 1} / ${alts.length}`);
  });
  expect(dialog.showModal).toHaveBeenCalledTimes(alts.length);
}
