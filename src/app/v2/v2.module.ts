import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared.module';
import { V2ArtworksPageComponent } from './artworks-page/artworks-page.component';
import { V2AuthorAreaComponent } from './author-area/author-area.component';
import { V2BreadcrumbComponent } from './breadcrumb/breadcrumb.component';
import { V2EngineeringPageComponent } from './engineering-page/engineering-page.component';
import { V2GalleryComponent } from './gallery/gallery.component';
import { V2HeaderAreaComponent } from './header-area/header-area.component';
import { V2HeroAreaComponent } from './hero-area/hero-area.component';
import { V2IndexItemComponent } from './index-item/index-item.component';
import { V2IndexPageComponent } from './index-page/index-page.component';
import { V2JourneyPageComponent } from './journey-page/journey-page.component';
import { ParallaxDirective } from './motion/parallax.directive';

// /v2 の下のページです。v1 だけを見る人には読み込ませないよう、/v2 へ来たときに読み込みます。
const routes: Routes = [
  { path: '', component: V2IndexPageComponent },
  { path: 'engineering', component: V2EngineeringPageComponent },
  { path: 'artworks', component: V2ArtworksPageComponent },
  { path: 'journey', component: V2JourneyPageComponent },
];

@NgModule({
  declarations: [
    V2ArtworksPageComponent,
    V2AuthorAreaComponent,
    V2BreadcrumbComponent,
    V2EngineeringPageComponent,
    V2GalleryComponent,
    V2HeaderAreaComponent,
    V2HeroAreaComponent,
    V2IndexItemComponent,
    V2IndexPageComponent,
    V2JourneyPageComponent,
    ParallaxDirective,
  ],
  imports: [SharedModule, RouterModule.forChild(routes)],
})
export class V2Module { }
