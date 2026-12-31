export function getListScrollEdges(scrollTop: number, scrollHeight: number, clientHeight: number) {
  const max = Math.max(0, scrollHeight - clientHeight);
  const top = Math.min(max, Math.max(0, scrollTop));
  return { top: top > 1, bottom: max - top > 1 };
}
