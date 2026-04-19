export type BlockType =
  | 'section'
  | 'container'
  | 'columns'
  | 'column'
  | 'heading'
  | 'paragraph'
  | 'image'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'box'
  | 'video';

export type BlockStyle = Record<string, string | undefined>;

export interface BlockNode {
  id: string;
  type: BlockType;
  children?: BlockNode[];
  props: Record<string, unknown>;
  style: BlockStyle;
}

export interface EditorPage {
  id: string;
  name: string;
  root: BlockNode;
}

export interface SiteState {
  pages: EditorPage[];
  currentPageIndex: number;
}

export interface PaletteDragPayload {
  palette: true;
  type: BlockType;
}

export function isPaletteDrag(x: unknown): x is PaletteDragPayload {
  return typeof x === 'object' && x !== null && (x as PaletteDragPayload).palette === true;
}
