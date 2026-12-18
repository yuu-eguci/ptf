import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { GalleryItemComponent } from './gallery-item/gallery-item.component';
import { ImageViewerComponent } from './image-viewer/image-viewer.component';
import { ProjectComponent } from './project/project.component';
import { SkillBadgesComponent } from './skill-badges/skill-badges.component';

// v1 と v2 の両方のページで使う部品です。見た目は、それぞれの版の CSS で付けます。
@NgModule({
  imports: [CommonModule],
  declarations: [GalleryItemComponent, ImageViewerComponent, ProjectComponent, SkillBadgesComponent],
  exports: [CommonModule, GalleryItemComponent, ImageViewerComponent, ProjectComponent, SkillBadgesComponent],
})
export class SharedModule { }
