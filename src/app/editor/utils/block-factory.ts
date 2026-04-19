import { BlockNode, BlockType } from '../models/block.model';

function uid(): string {
  return crypto.randomUUID();
}

export function canHaveChildren(type: BlockType): boolean {
  return type === 'section' || type === 'container' || type === 'columns' || type === 'column' || type === 'box';
}

export function createBlock(type: BlockType): BlockNode {
  const id = uid();
  switch (type) {
    case 'section':
      return {
        id,
        type,
        children: [],
        props: { name: 'Section' },
        style: {
          padding: '48px 24px',
          background: '#f4f6f8',
          minHeight: '120px',
        },
      };
    case 'container':
      return {
        id,
        type,
        children: [],
        props: {},
        style: {
          maxWidth: '980px',
          margin: '0 auto',
          padding: '24px',
          background: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 8px 30px rgba(15, 23, 42, 0.06)',
        },
      };
    case 'columns':
      return {
        id,
        type: 'columns',
        children: [createColumn(), createColumn()],
        props: { gap: '24px' },
        style: { display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'stretch' },
      };
    case 'column':
      return createColumn();
    case 'heading':
      return {
        id,
        type: 'heading',
        props: { text: 'New heading', level: 2, align: 'left' },
        style: { fontSize: '32px', fontWeight: '700', color: '#0f172a', margin: '0 0 12px' },
      };
    case 'paragraph':
      return {
        id,
        type: 'paragraph',
        props: {
          text: 'Double-click to edit. Add sections, images, and buttons from the left panel — or drag them onto the canvas.',
          align: 'left',
        },
        style: { fontSize: '16px', lineHeight: '1.65', color: '#334155', margin: '0' },
      };
    case 'image':
      return {
        id,
        type: 'image',
        props: {
          src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop&q=60',
          alt: 'Placeholder',
        },
        style: { width: '100%', borderRadius: '10px', objectFit: 'cover', maxHeight: '360px' },
      };
    case 'button':
      return {
        id,
        type: 'button',
        props: { label: 'Call to action', href: '#', align: 'left' },
        style: {
          display: 'inline-block',
          padding: '12px 22px',
          background: '#0f766e',
          color: '#ffffff',
          borderRadius: '999px',
          fontWeight: '600',
          textDecoration: 'none',
          border: 'none',
          cursor: 'pointer',
        },
      };
    case 'divider':
      return {
        id,
        type: 'divider',
        props: {},
        style: { border: 'none', borderTop: '1px solid #e2e8f0', margin: '16px 0' },
      };
    case 'spacer':
      return {
        id,
        type: 'spacer',
        props: { height: '32' },
        style: { height: '32px' },
      };
    case 'box':
      return {
        id,
        type: 'box',
        children: [],
        props: {},
        style: {
          padding: '20px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '10px',
          minHeight: '80px',
        },
      };
    case 'video':
      return {
        id,
        type: 'video',
        props: { embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' },
        style: { aspectRatio: '16 / 9', width: '100%', borderRadius: '10px', border: 'none' },
      };
    default:
      return {
        id,
        type: 'paragraph',
        props: { text: 'Block', align: 'left' },
        style: {},
      };
  }
}

function createColumn(): BlockNode {
  return {
    id: uid(),
    type: 'column',
    children: [],
    props: { flex: '1' },
    style: {
      flex: '1 1 280px',
      minWidth: '0',
      padding: '8px',
      background: 'transparent',
    },
  };
}
