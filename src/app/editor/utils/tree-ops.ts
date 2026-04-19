import { BlockNode } from '../models/block.model';

export function cloneTree(root: BlockNode): BlockNode {
  return JSON.parse(JSON.stringify(root)) as BlockNode;
}

export function findNode(root: BlockNode, id: string): BlockNode | null {
  if (root.id === id) return root;
  if (!root.children) return null;
  for (const c of root.children) {
    const f = findNode(c, id);
    if (f) return f;
  }
  return null;
}

export function findParent(root: BlockNode, childId: string): BlockNode | null {
  if (!root.children) return null;
  for (const c of root.children) {
    if (c.id === childId) return root;
    const deeper = findParent(c, childId);
    if (deeper) return deeper;
  }
  return null;
}

export function insertChild(root: BlockNode, parentId: string, index: number, node: BlockNode): BlockNode {
  if (root.id === parentId) {
    const children = root.children ? [...root.children] : [];
    const i = Math.max(0, Math.min(index, children.length));
    children.splice(i, 0, node);
    return { ...root, children };
  }
  if (!root.children) return root;
  return {
    ...root,
    children: root.children.map((c) => insertChild(c, parentId, index, node)),
  };
}

export function removeNode(root: BlockNode, id: string): BlockNode {
  if (root.id === id) {
    throw new Error('Cannot remove root');
  }
  if (!root.children) return root;
  const idx = root.children.findIndex((c) => c.id === id);
  if (idx >= 0) {
    return {
      ...root,
      children: [...root.children.slice(0, idx), ...root.children.slice(idx + 1)],
    };
  }
  return {
    ...root,
    children: root.children.map((c) => removeNode(c, id)),
  };
}

export function replaceNode(root: BlockNode, id: string, next: BlockNode): BlockNode {
  if (root.id === id) return next;
  if (!root.children) return root;
  return {
    ...root,
    children: root.children.map((c) => replaceNode(c, id, next)),
  };
}

export function mapNode(root: BlockNode, id: string, fn: (n: BlockNode) => BlockNode): BlockNode {
  if (root.id === id) return fn(root);
  if (!root.children) return root;
  return {
    ...root,
    children: root.children.map((c) => mapNode(c, id, fn)),
  };
}
