import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BlockNode } from '../models/block.model';
import { canHaveChildren as canHoldChildren } from '../utils/block-factory';
import { EditorStateService } from '../services/editor-state.service';

@Component({
  selector: 'app-block-renderer',
  standalone: true,
  imports: [CommonModule, DragDropModule, BlockRendererComponent],
  templateUrl: './block-renderer.component.html',
  styleUrl: './block-renderer.component.scss',
})
export class BlockRendererComponent {
  readonly node = input.required<BlockNode>();
  readonly isRoot = input(false);

  readonly canHold = canHoldChildren;

  readonly editor = inject(EditorStateService);
  private readonly sanitizer = inject(DomSanitizer);

  selectedId = this.editor.selectedId;
  mode = this.editor.mode;

  safeVideoUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  isSelected(id: string): boolean {
    return this.selectedId() === id;
  }

  onSelect(event: MouseEvent, id: string): void {
    event.stopPropagation();
    if (this.mode() === 'preview') return;
    this.editor.select(id);
  }

  onDrop(event: CdkDragDrop<unknown>, parentId: string): void {
    this.editor.handleDrop(event, parentId);
  }

  dragData(n: BlockNode): { id: string } {
    return this.editor.dragDataForBlock(n);
  }

  showDropZone(): boolean {
    const n = this.node();
    return canHoldChildren(n.type) && (n.children?.length ?? 0) === 0;
  }

}
