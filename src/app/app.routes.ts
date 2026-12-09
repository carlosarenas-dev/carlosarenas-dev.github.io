import { Routes } from '@angular/router';
import { HomeComponent } from './home/home';
import { ProjectComponent } from './project/project';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'proyecto/:id', component: ProjectComponent },
  { path: '**', redirectTo: '' },
];
