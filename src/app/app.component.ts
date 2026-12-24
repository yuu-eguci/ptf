import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.sass'],
  standalone: false
})
export class AppComponent {
  year = new Date().getFullYear();

  // `#main` だけだと <base href="/"> に対して解決され、トップへ移ってしまいます。
  // いまのページの本文へ進むよう、パスを付けます。
  readonly skipHref = toSignal(inject(Router).events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map(({ urlAfterRedirects }) => `${urlAfterRedirects.split(/[?#]/)[0]}#main`),
  ), { initialValue: '#main' });
}
