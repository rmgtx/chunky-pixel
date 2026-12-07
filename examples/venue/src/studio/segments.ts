// The standalone build includes the shared tracker before the React bundle.
// React 19 invokes the returned observer cleanup when the element unmounts.
declare function trackSelection(group: HTMLDivElement): () => void;
export function segmentRef(group: HTMLDivElement | null) {
  if (group) return trackSelection(group);
}
