import { Injectable, computed, signal } from '@angular/core';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import {
  BlockNode,
  BlockType,
  EditorPage,
  PaletteDragPayload,
  SiteState,
  isPaletteDrag,
} from '../models/block.model';
import { canHaveChildren, createBlock } from '../utils/block-factory';
import { cloneTree, findNode, insertChild, mapNode, removeNode, replaceNode } from '../utils/tree-ops';
import { createInitialSite } from '../utils/initial-site';

const MAX_HISTORY = 80;

@Injectable({ providedIn: 'root' })
export class EditorStateService {
  readonly site = signal<SiteState>(createInitialSite());
  readonly selectedId = signal<string | null>(null);
  readonly viewport = signal<'desktop' | 'tablet' | 'mobile'>('desktop');
  readonly mode = signal<'edit' | 'preview'>('edit');

  readonly currentPage = computed(() => {
    const s = this.site();
    return s.pages[s.currentPageIndex] ?? s.pages[0];
  });

  private past: SiteState[] = [];
  private future: SiteState[] = [];

  select(id: string | null): void {
    this.selectedId.set(id);
  }

  snapshot(): SiteState {
    return JSON.parse(JSON.stringify(this.site())) as SiteState;
  }

  private pushHistory(): void {
    this.past.push(this.snapshot());
    if (this.past.length > MAX_HISTORY) this.past.shift();
    this.future = [];
  }

  undo(): void {
    if (!this.past.length) return;
    this.future.push(this.snapshot());
    this.site.set(this.past.pop()!);
  }

  redo(): void {
    if (!this.future.length) return;
    this.past.push(this.snapshot());
    this.site.set(this.future.pop()!);
  }

  canUndo(): boolean {
    return this.past.length > 0;
  }

  canRedo(): boolean {
    return this.future.length > 0;
  }

  private commit(next: SiteState): void {
    this.pushHistory();
    this.site.set(next);
  }

  private updateCurrentRoot(root: BlockNode): void {
    const s = this.snapshot();
    const i = s.currentPageIndex;
    s.pages[i] = { ...s.pages[i], root };
    this.commit(s);
  }

  addPage(): void {
    const s = this.snapshot();
    const id = crypto.randomUUID();
    const root = createBlock('section');
    root.id = 'root';
    root.children = [];
    s.pages.push({ id, name: 'Page ' + (s.pages.length + 1), root });
    s.currentPageIndex = s.pages.length - 1;
    this.commit(s);
    this.select(null);
  }

  setPageIndex(index: number): void {
    const s = this.snapshot();
    if (index < 0 || index >= s.pages.length) return;
    s.currentPageIndex = index;
    this.commit(s);
    this.select(null);
  }

  renamePage(index: number, name: string): void {
    const s = this.snapshot();
    if (!s.pages[index]) return;
    s.pages[index] = { ...s.pages[index], name };
    this.commit(s);
  }

  duplicatePage(index: number): void {
    const s = this.snapshot();
    const p = s.pages[index];
    if (!p) return;
    const copy: EditorPage = {
      id: crypto.randomUUID(),
      name: p.name + ' copy',
      root: cloneTree(p.root),
    };
    this.reassignIds(copy.root);
    s.pages.splice(index + 1, 0, copy);
    s.currentPageIndex = index + 1;
    this.commit(s);
    this.select(null);
  }

  private reassignIds(node: BlockNode): void {
    node.id = crypto.randomUUID();
    node.children?.forEach((c) => this.reassignIds(c));
  }

  importSite(state: SiteState): void {
    this.commit(state);
    this.select(null);
  }

  exportJson(): string {
    return JSON.stringify(this.site(), null, 2);
  }

  addBlockFromPalette(parentId: string, index: number, type: BlockType): void {
    const page = this.currentPage();
    if (!page) return;
    const parent = findNode(page.root, parentId);
    if (!parent || !canHaveChildren(parent.type)) return;
    const node = createBlock(type);
    const root = insertChild(page.root, parentId, index, node);
    this.updateCurrentRoot(root);
    this.select(node.id);
  }

  deleteSelected(): void {
    const id = this.selectedId();
    if (!id || id === 'root') return;
    const page = this.currentPage();
    if (!page) return;
    try {
      const root = removeNode(page.root, id);
      this.updateCurrentRoot(root);
      this.select(null);
    } catch {
      /* noop */
    }
  }

  patchBlock(id: string, patch: { props?: Record<string, unknown>; style?: BlockNode['style'] }): void {
    const page = this.currentPage();
    if (!page) return;
    const root = mapNode(page.root, id, (n) => ({
      ...n,
      props: patch.props ? { ...n.props, ...patch.props } : n.props,
      style: patch.style ? { ...n.style, ...patch.style } : n.style,
    }));
    this.updateCurrentRoot(root);
  }

  replaceBlock(id: string, next: BlockNode): void {
    const page = this.currentPage();
    if (!page) return;
    const root = replaceNode(page.root, id, next);
    this.updateCurrentRoot(root);
  }

  static readonly PALETTE_LIST_ID = 'drop-palette';

  parseListId(listDomId: string): string | null {
    if (listDomId === EditorStateService.PALETTE_LIST_ID) return EditorStateService.PALETTE_LIST_ID;
    const match = /^drop-(.*)$/.exec(listDomId);
    return match?.[1] ?? null;
  }

  handleDrop(event: CdkDragDrop<unknown>, parentId: string): void {
    const page = this.currentPage();
    if (!page) return;
    const parent = findNode(page.root, parentId);
    if (!parent || !canHaveChildren(parent.type)) return;

    if (event.previousContainer.id === EditorStateService.PALETTE_LIST_ID) {
      const data = event.item.data as unknown;
      if (isPaletteDrag(data)) {
        this.addBlockFromPalette(parentId, event.currentIndex, data.type);
      }
      return;
    }

    if (event.previousContainer === event.container) {
      this.reorderChildren(parentId, event.previousIndex, event.currentIndex);
      return;
    }

    const fromId = this.parseListId(event.previousContainer.id);
    if (!fromId || fromId === EditorStateService.PALETTE_LIST_ID) return;
    const childId = (event.item.data as { id?: string })?.id;
    if (!childId) return;
    this.moveBetween(parentId, event.currentIndex, childId);
  }

  private reorderChildren(parentId: string, fromIndex: number, toIndex: number): void {
    const page = this.currentPage();
    if (!page) return;
    const parent = findNode(page.root, parentId);
    if (!parent?.children) return;
    const children = [...parent.children];
    moveItemInArray(children, fromIndex, toIndex);
    const root = mapNode(page.root, parentId, (n) => ({ ...n, children }));
    this.updateCurrentRoot(root);
  }

  private moveBetween(toParentId: string, toIndex: number, childId: string): void {
    const page = this.currentPage();
    if (!page) return;
    const moving = findNode(page.root, childId);
    if (!moving) return;
    try {
      const rootRemoved = removeNode(page.root, childId);
      const root = insertChild(rootRemoved, toParentId, toIndex, moving);
      this.updateCurrentRoot(root);
    } catch {
      /* noop */
    }
  }

  palettePayload(type: BlockType): PaletteDragPayload {
    return { palette: true, type };
  }

  dragDataForBlock(node: BlockNode): { id: string } {
    return { id: node.id };
  }
}
