import { BlockNode, EditorPage, SiteState } from '../models/block.model';
import { createBlock } from './block-factory';

export function createRootBlock(): BlockNode {
  const root = createBlock('section');
  root.id = 'root';
  root.props = { name: 'Page' };
  root.style = {
    ...root.style,
    minHeight: '100%',
    padding: '0',
    background: '#eef2f6',
  };
  const hero = createBlock('container');
  const h = createBlock('heading');
  h.props = { text: 'Build your site', level: 1, align: 'center' };
  h.style = { ...h.style, fontSize: '40px', textAlign: 'center' };
  const p = createBlock('paragraph');
  p.props = {
    text: 'Drag widgets from the left or click to add. Resize the preview with the device icons.',
    align: 'center',
  };
  p.style = { ...p.style, textAlign: 'center', maxWidth: '640px', margin: '0 auto' };
  hero.children = [h, p];
  root.children = [hero];
  return root;
}

export function createInitialSite(): SiteState {
  const page: EditorPage = {
    id: 'page-home',
    name: 'Home',
    root: createRootBlock(),
  };
  return { pages: [page], currentPageIndex: 0 };
}
