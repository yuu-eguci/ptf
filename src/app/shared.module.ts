import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { GalleryItemComponent } from './gallery-item/gallery-item.component';
import { ImageViewerComponent } from './image-viewer/image-viewer.component';
import { ProjectComponent } from './project/project.component';
import { SkillBadgesComponent } from './skill-badges/skill-badges.component';

// 複数のページで使う部品です。見た目は src/styles-v2.sass で付けます。
@NgModule({
  imports: [CommonModule],
  declarations: [GalleryItemComponent, ImageViewerComponent, ProjectComponent, SkillBadgesComponent],
  exports: [CommonModule, GalleryItemComponent, ImageViewerComponent, ProjectComponent, SkillBadgesComponent],
})
export class SharedModule { }
