import { Component } from '@angular/core';

import { ViewerImage } from '../image-viewer/image-viewer.component';
import { Skill } from '../skill-badges/skill-badges.component';

@Component({
  selector: 'app-engineering-page',
  templateUrl: './engineering-page.component.html',
  styleUrls: ['./engineering-page.component.sass'],
  standalone: false
})
export class EngineeringPageComponent {

  // 拡大できる図です。テンプレートのリンクと同じ順番に並べます。
  flowImages: ViewerImage[] = [
    { src: '/assets/img/bg-img/my-flow-2.webp', alt: 'Conventional development flow' },
    { src: '/assets/img/bg-img/my-flow-1.webp', alt: 'New development flow' },
    { src: '/assets/img/bg-img/i-am-in-charge-of-these-areas.webp', alt: 'The areas I am in charge of' },
  ];

  skillSetFramework: Skill[] = [
    {
      skillTitle: 'Django',
      iClass: 'devicon-django-plain',
      color: '#fff',
      backgroundColor: '#d06d8c',
    },
    {
      skillTitle: '.NET',
      iClass: 'devicon-dot-net-plain-wordmark',
      color: '#fff',
      backgroundColor: '#65ace4',
    },
    {
      skillTitle: 'Angular',
      iClass: 'devicon-angularjs-plain',
      color: '#fff',
      backgroundColor: '#a0c238',
    },
    {
      skillTitle: 'Bootstrap',
      iClass: 'devicon-bootstrap-plain',
      color: '#fff',
      backgroundColor: '#56a764',
    },
  ];

  skillSetDatabase: Skill[] = [
    {
      skillTitle: 'MySQL',
      iClass: 'devicon-mysql-plain',
      color: '#fff',
      backgroundColor: '#d16b16',
    },
    {
      skillTitle: 'SqlServer',
      iClass: 'fas fa-server',
      color: '#fff',
      backgroundColor: '#cc528b',
    },
  ];

  skillSetVersioning: Skill[] = [
    {
      skillTitle: 'Git',
      iClass: 'devicon-git-plain',
      color: '#fff',
      backgroundColor: '#9460a0',
    },
    {
      skillTitle: 'GitHub',
      iClass: 'devicon-github-plain',
      color: '#fff',
      backgroundColor: '#0074bf',
    },
    {
      skillTitle: 'GitLab',
      iClass: 'devicon-gitlab-plain',
      color: '#fff',
      backgroundColor: '#b80117',
    },
  ];

  skillSetEditor: Skill[] = [
    {
      skillTitle: 'Visual Studio Code',
      iClass: 'devicon-visualstudio-plain',
      color: '#fff',
      backgroundColor: '#222584',
    },
    {
      skillTitle: 'Sublime Text3',
      iClass: 'devicon-devicon-plain',
      color: '#fff',
      backgroundColor: '#00904a',
    },
  ];

  skillSetPlatform: Skill[] = [
    {
      skillTitle: 'heroku',
      iClass: 'devicon-heroku-original',
      color: '#fff',
      backgroundColor: '#edc600',
    },
    {
      skillTitle: 'Linux',
      iClass: 'devicon-linux-plain',
      color: '#fff',
      backgroundColor: '#261e1c',
    },
  ];

  skillSetFrontEnd: Skill[] = [
    {
      skillTitle: 'HTML',
      iClass: 'devicon-html5-plain',
      color: '#fff',
      backgroundColor: '#6d1782',
    },
    {
      skillTitle: 'CSS',
      iClass: 'devicon-css3-plain',
      color: '#fff',
      backgroundColor: '#8f253b',
    },
    {
      skillTitle: 'JavaScript',
      iClass: 'devicon-javascript-plain',
      color: '#fff',
      backgroundColor: '#a0c238',
    },
    {
      skillTitle: 'TypeScript',
      iClass: 'devicon-typescript-plain',
      color: '#fff',
      backgroundColor: '#d16b16',
    },
  ];

  skillSetBackEnd: Skill[] = [
    {
      skillTitle: 'Python',
      iClass: 'devicon-python-plain',
      color: '#fff',
      backgroundColor: '#0168b3',
    },
    {
      skillTitle: 'C#',
      iClass: 'devicon-csharp-plain',
      color: '#fff',
      backgroundColor: '#b88b26',
    },
    {
      skillTitle: 'PHP',
      iClass: 'devicon-php-plain',
      color: '#fff',
      backgroundColor: '#c30068',
    },
  ];
}
