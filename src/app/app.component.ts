import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

import { themeOf } from './theme/theme';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.sass'],
  standalone: false
})
export class AppComponent {
  year = new Date().getFullYear();

  // `#main` は <base href="/"> に対して解決されるので、トップ (v1) へ移ってしまいます。
  // v2 のページでは、いまのページの本文へ進むよう、パスを付けます。v1 は今までどおりです。
  readonly skipHref = toSignal(inject(Router).events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map(({ urlAfterRedirects }) => {
      const path = urlAfterRedirects.split(/[?#]/)[0];
      return themeOf(path) === 'v2' ? `${path}#main` : '#main';
    }),
  ), { initialValue: '#main' });
}
