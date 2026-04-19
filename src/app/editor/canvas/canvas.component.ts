import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { BlockRendererComponent } from '../block-renderer/block-renderer.component';
import { EditorStateService } from '../services/editor-state.service';

@Component({
  selector: 'app-canvas',
  standalone: true,
  imports: [CommonModule, BlockRendererComponent],
  templateUrl: './canvas.component.html',
  styleUrl: './canvas.component.scss',
})
export class CanvasComponent {
  readonly editor = inject(EditorStateService);

  readonly page = this.editor.currentPage;
  readonly viewport = this.editor.viewport;
  readonly mode = this.editor.mode;

  clearSelection(ev: MouseEvent): void {
    if (ev.target === ev.currentTarget) this.editor.select(null);
  }
}
