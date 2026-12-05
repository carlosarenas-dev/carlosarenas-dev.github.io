import { ChangeDetectionStrategy, Component, HostListener, signal, viewChild } from '@angular/core';
import { DeskSceneComponent } from './scene/desk-scene';
import { TerminalComponent } from './terminal/terminal';

type Phase = 'outside' | 'entering' | 'inside' | 'leaving';

@Component({
  selector: 'app-root',
  imports: [DeskSceneComponent, TerminalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly phase = signal<Phase>('outside');
  private readonly scene = viewChild.required(DeskSceneComponent);

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (this.phase() === 'outside' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.enter();
    }
  }

  async enter() {
    if (this.phase() !== 'outside') return;
    this.phase.set('entering');
    await this.scene().zoomIn(() => this.phase.set('inside'));
  }

  async exit() {
    this.phase.set('leaving');
    await this.scene().zoomOut();
    this.phase.set('outside');
  }
}
