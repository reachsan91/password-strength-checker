import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { EditorStateService } from '../services/editor-state.service';
import { LayerNodeComponent } from './layer-node.component';

@Component({
  selector: 'app-layers',
  standalone: true,
  imports: [CommonModule, LayerNodeComponent],
  templateUrl: './layers.component.html',
  styleUrl: './layers.component.scss',
})
export class LayersComponent {
  readonly editor = inject(EditorStateService);
  readonly page = this.editor.currentPage;
}
