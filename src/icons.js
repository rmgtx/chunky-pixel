// Only reviewed library paths and fixed sizes may enter this SVG string.
function icon(name,size=18){
  if(!Object.hasOwn(iconPaths,name)||typeof name!=='string')throw new RangeError('Unknown utility icon');
  if(![16,18,20].includes(size))throw new RangeError('Use 16, 18 or 20 px');
  return '<svg class="cp-glyph" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+iconPaths[name]+'</svg>';
}
function placeIcons(root){
  for(const slot of root.querySelectorAll('[data-cp-glyph]')){
    slot.outerHTML=icon(slot.dataset.cpGlyph,Number(slot.dataset.size||18));
  }
}
