import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { CanvasComponent } from './canvas/canvas.component';
import { EditorStateService } from './services/editor-state.service';
import { InspectorComponent } from './inspector/inspector.component';
import { LayersComponent } from './layers/layers.component';
import { PaletteComponent } from './palette/palette.component';
import { ToolbarComponent } from './toolbar/toolbar.component';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    ToolbarComponent,
    PaletteComponent,
    CanvasComponent,
    InspectorComponent,
    LayersComponent,
  ],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.scss',
})
export class EditorComponent {
  readonly editor = inject(EditorStateService);

  @HostListener('document:keydown', ['$event'])
  onKey(ev: KeyboardEvent): void {
    const t = ev.target as HTMLElement | null;
    if (t?.closest('input, textarea, select')) {
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'z' || ev.key === 'y')) {
        /* allow native undo in fields */
        return;
      }
    }

    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'z') {
      ev.preventDefault();
      if (ev.shiftKey) this.editor.redo();
      else this.editor.undo();
      return;
    }
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'y') {
      ev.preventDefault();
      this.editor.redo();
      return;
    }
    if (this.editor.mode() !== 'edit') return;
    if (ev.key === 'Delete' || ev.key === 'Backspace') {
      if (t?.closest('input, textarea, [contenteditable="true"]')) return;
      this.editor.deleteSelected();
    }
  }
}
