import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { BlockNode, BlockType } from '../models/block.model';
import { EditorStateService } from '../services/editor-state.service';
import { canHaveChildren } from '../utils/block-factory';
import { findNode, findParent } from '../utils/tree-ops';

interface PaletteItem {
  type: BlockType;
  title: string;
  desc: string;
  icon: string;
}

@Component({
  selector: 'app-palette',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  templateUrl: './palette.component.html',
  styleUrl: './palette.component.scss',
})
export class PaletteComponent {
  readonly editor = inject(EditorStateService);

  readonly paletteId = EditorStateService.PALETTE_LIST_ID;

  readonly items: PaletteItem[] = [
    { type: 'section', title: 'Section', desc: 'Full-width strip', icon: '▭' },
    { type: 'container', title: 'Container', desc: 'Centered content box', icon: '▢' },
    { type: 'columns', title: 'Columns', desc: 'Responsive columns', icon: '⊞' },
    { type: 'box', title: 'Box', desc: 'Card / panel', icon: '⬚' },
    { type: 'heading', title: 'Heading', desc: 'Title text', icon: 'H' },
    { type: 'paragraph', title: 'Paragraph', desc: 'Body copy', icon: '¶' },
    { type: 'image', title: 'Image', desc: 'Photo or graphic', icon: '🖼' },
    { type: 'button', title: 'Button', desc: 'Call to action', icon: '⏺' },
    { type: 'video', title: 'Video', desc: 'Embed player', icon: '▶' },
    { type: 'divider', title: 'Divider', desc: 'Horizontal rule', icon: '—' },
    { type: 'spacer', title: 'Spacer', desc: 'Vertical gap', icon: '↕' },
  ];

  payload(type: BlockType) {
    return this.editor.palettePayload(type);
  }

  quickAdd(type: BlockType): void {
    const id = this.editor.selectedId();
    const page = this.editor.currentPage();
    if (!page) return;
    const target = id ? findClosestDropTarget(page.root, id) : page.root.id;
    this.editor.addBlockFromPalette(target, childCount(page.root, target), type);
  }
}

function childCount(root: BlockNode, parentId: string): number {
  const n = findNode(root, parentId);
  return n?.children?.length ?? 0;
}

function findClosestDropTarget(root: BlockNode, selectedId: string): string {
  const selected = findNode(root, selectedId);
  if (!selected) return root.id;
  let cur: BlockNode | null = selected;
  while (cur) {
    if (canHaveChildren(cur.type)) return cur.id;
    const p = findParent(root, cur.id);
    cur = p;
  }
  return root.id;
}
