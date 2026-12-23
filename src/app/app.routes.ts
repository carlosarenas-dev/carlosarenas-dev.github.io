import { Routes } from '@angular/router';
import { BlogListComponent } from './blog/blog-list';
import { BlogPostComponent } from './blog/blog-post';
import { PROJECTS } from './content';
import { HomeComponent } from './home/home';
import { NotFoundComponent } from './not-found/not-found';
import { ProjectComponent } from './project/project';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'proyecto/:id',
    component: ProjectComponent,
    canMatch: [(_route, segments) => PROJECTS.some((p) => p.id === segments[1]?.path)],
  },
  { path: 'blog', component: BlogListComponent },
  { path: 'blog/:slug', component: BlogPostComponent },
  { path: '**', component: NotFoundComponent },
];
