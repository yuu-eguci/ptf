import { inject, NgModule } from '@angular/core';
import {
  ActivatedRouteSnapshot, provideRouter, RedirectFunction, Router, RouterModule, Routes, ViewTransitionInfo, withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { prefersReducedMotion } from './v2/motion/motion';

// 以前の URL (/v1 と /v2 、その下の /v1/artworks など) は、クエリと # を保ったまま接頭辞を除いた URL へ移します。
const withoutPrefix: RedirectFunction = ({ params, queryParams, fragment }) =>
  inject(Router).createUrlTree(['/', ...(params['page'] ? [params['page']] : [])], { queryParams, fragment: fragment ?? undefined });

export const routes: Routes = [
  ...['v1', 'v2'].flatMap(prefix => [
    { path: prefix, pathMatch: 'full' as const, redirectTo: withoutPrefix },
    { path: `${prefix}/:page`, redirectTo: withoutPrefix },
  ]),
  {
    path: '',
    loadChildren: () => import('./v2/v2.module').then(m => m.V2Module),
  },
];

function leaf(snapshot: ActivatedRouteSnapshot) {
  while (snapshot.firstChild) {
    snapshot = snapshot.firstChild;
  }
  return snapshot;
}

// 画面の切り替えを動かすのは、ページ間の移動だけです。
// 同じページの中の移動 (#artworks など) と、動きを減らす設定のときは動かしません。
export function skipNeedlessTransition({ transition, from, to }: ViewTransitionInfo) {
  if (prefersReducedMotion() || leaf(from).routeConfig === leaf(to).routeConfig) {
    transition.skipTransition();
  }
}

@NgModule({
  imports: [RouterModule],
  exports: [RouterModule],
  providers: [
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: skipNeedlessTransition }),
    ),
  ],
})
export class AppRoutingModule { }
