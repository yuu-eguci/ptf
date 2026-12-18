import { NgModule } from '@angular/core';
import {
  provideRouter, RouterModule, Routes, ViewTransitionInfo, withInMemoryScrolling, withViewTransitions,
} from '@angular/router';
import { EngineeringPageComponent } from './engineering-page/engineering-page.component';
import { ArtworksPageComponent } from './artworks-page/artworks-page.component';
import { IndexPageComponent } from './index-page/index-page.component';
import { JourneyPageComponent } from './journey-page/journey-page.component';
import { prefersReducedMotion } from './motion/motion';


const routes: Routes = [
  { path: '', component: IndexPageComponent },
  { path: 'engineering', component: EngineeringPageComponent },
  { path: 'artworks', component: ArtworksPageComponent },
  { path: 'journey', component: JourneyPageComponent },
];

// ページ間の移動だけを動かします。同じページの中の移動 (#artworks など) や、動きを減らす設定のときは動かしません。
export function skipNeedlessTransition({ transition, from, to }: ViewTransitionInfo) {
  if (prefersReducedMotion() || from.firstChild?.routeConfig === to.firstChild?.routeConfig) {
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
