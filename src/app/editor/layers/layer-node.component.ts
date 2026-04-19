import { CommonModule } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { BlockNode } from '../models/block.model';
import { EditorStateService } from '../services/editor-state.service';

@Component({
  selector: 'app-layer-node',
  standalone: true,
  imports: [CommonModule, LayerNodeComponent],
  templateUrl: './layer-node.component.html',
  styleUrl: './layers.component.scss',
})
export class LayerNodeComponent {
  readonly editor = inject(EditorStateService);

  readonly node = input.required<BlockNode>();
  readonly depth = input(0);

  select(id: string, ev: MouseEvent): void {
    ev.stopPropagation();
    this.editor.select(id);
  }

  isSel(id: string): boolean {
    return this.editor.selectedId() === id;
  }
}
