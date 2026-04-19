import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BlockNode, BlockType } from '../models/block.model';
import { EditorStateService } from '../services/editor-state.service';
import { canHaveChildren as blockAcceptsChildren } from '../utils/block-factory';
import { findNode } from '../utils/tree-ops';

@Component({
  selector: 'app-inspector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inspector.component.html',
  styleUrl: './inspector.component.scss',
})
export class InspectorComponent {
  readonly editor = inject(EditorStateService);

  readonly selected = computed<BlockNode | null>(() => {
    const id = this.editor.selectedId();
    const page = this.editor.currentPage();
    if (!id || !page || id === 'root') return null;
    return findNode(page.root, id);
  });

  acceptsChildren(type: BlockType): boolean {
    return blockAcceptsChildren(type);
  }

  patchProp(key: string, value: unknown): void {
    const b = this.selected();
    if (!b) return;
    this.editor.patchBlock(b.id, { props: { [key]: value } });
  }

  patchStyle(key: string, value: string): void {
    const b = this.selected();
    if (!b) return;
    this.editor.patchBlock(b.id, { style: { [key]: value } });
  }

  strProp(key: string): string {
    const b = this.selected();
    if (!b) return '';
    const v = b.props[key];
    return v == null ? '' : String(v);
  }

  strStyle(key: string): string {
    const b = this.selected();
    if (!b) return '';
    const v = b.style[key];
    return v == null ? '' : String(v);
  }

  numProp(key: string): number {
    const n = Number(this.strProp(key));
    return Number.isFinite(n) ? n : 0;
  }
}
