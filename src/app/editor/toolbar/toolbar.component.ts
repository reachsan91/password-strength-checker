import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorStateService } from '../services/editor-state.service';

@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.scss',
})
export class ToolbarComponent {
  readonly editor = inject(EditorStateService);
  readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  readonly site = this.editor.site;

  undo(): void {
    this.editor.undo();
  }

  redo(): void {
    this.editor.redo();
  }

  setViewport(v: 'desktop' | 'tablet' | 'mobile'): void {
    this.editor.viewport.set(v);
  }

  togglePreview(): void {
    this.editor.mode.update((m) => (m === 'edit' ? 'preview' : 'edit'));
  }

  addPage(): void {
    this.editor.addPage();
  }

  duplicatePage(): void {
    this.editor.duplicatePage(this.editor.site().currentPageIndex);
  }

  onPageChange(ix: string): void {
    this.editor.setPageIndex(+ix);
  }

  rename(ev: Event, index: number): void {
    const v = (ev.target as HTMLInputElement).value;
    this.editor.renamePage(index, v);
  }

  exportJson(): void {
    const blob = new Blob([this.editor.exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'site-builder.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  openImport(): void {
    this.fileInput()?.nativeElement.click();
  }

  onImportFile(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (data?.pages) this.editor.importSite(data);
      } catch {
        /* ignore */
      }
      input.value = '';
    };
    reader.readAsText(file);
  }
}
