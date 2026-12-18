import { NgModule } from '@angular/core';
import {
  ActivatedRouteSnapshot, provideRouter, RouterModule, Routes, ViewTransitionInfo, withInMemoryScrolling, withViewTransitions,
} from '@angular/router';
import { EngineeringPageComponent } from './engineering-page/engineering-page.component';
import { ArtworksPageComponent } from './artworks-page/artworks-page.component';
import { IndexPageComponent } from './index-page/index-page.component';
import { JourneyPageComponent } from './journey-page/journey-page.component';
import { themeGuard } from './theme/theme';
import { prefersReducedMotion } from './v2/motion/motion';


// v1 (今までのサイト) は今までの URL に、v2 (新しいデザイン) は /v2 の下に置きます。
// 版をまたいで移動するときは、行き先の版の CSS を読み終えてから移動します。
export const routes: Routes = [
  {
    path: 'v2',
    canActivate: [themeGuard],
    data: { theme: 'v2' },
    loadChildren: () => import('./v2/v2.module').then(m => m.V2Module),
  },
  {
    path: '',
    canActivate: [themeGuard],
    data: { theme: 'v1' },
    children: [
      { path: '', component: IndexPageComponent },
      { path: 'engineering', component: EngineeringPageComponent },
      { path: 'artworks', component: ArtworksPageComponent },
      { path: 'journey', component: JourneyPageComponent },
    ],
  },
];

function isV2(snapshot: ActivatedRouteSnapshot | null) {
  for (; snapshot; snapshot = snapshot.firstChild) {
    if (snapshot.routeConfig?.path === 'v2') {
      return true;
    }
  }
  return false;
}

function leaf(snapshot: ActivatedRouteSnapshot) {
  while (snapshot.firstChild) {
    snapshot = snapshot.firstChild;
  }
  return snapshot;
}

// 画面の切り替えを動かすのは、v2 のページ間の移動だけです。
// v1 の中の移動、v1 と v2 の行き来、同じページの中の移動 (#artworks など)、動きを減らす設定のときは動かしません。
export function skipNeedlessTransition({ transition, from, to }: ViewTransitionInfo) {
  if (prefersReducedMotion() || !isV2(from) || !isV2(to) || leaf(from).routeConfig === leaf(to).routeConfig) {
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
