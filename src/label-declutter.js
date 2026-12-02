// Which map labels to show so none sits on top of another. Items are {key,x,y,w,h,rank} in screen pixels (centre x,y); the highest rank is placed
// first, and a label that would overlap one already placed is left out (zooming in spreads them apart and shows more). Pure, so it is tested.
export const pickLabels=(items,pad=4)=>{
  const placed=[],keep=new Set()
  for(const item of [...items].sort((a,b)=>b.rank-a.rank)){
    const box={l:item.x-item.w/2-pad,r:item.x+item.w/2+pad,t:item.y-item.h/2-pad,b:item.y+item.h/2+pad}
    if(placed.some(p=>box.l<p.r&&box.r>p.l&&box.t<p.b&&box.b>p.t))continue
    placed.push(box);keep.add(item.key)
  }
  return keep
}
// Rough pill size from the text it holds: the layer's labels are one line (Kannada name, then the English name beside it).
export const labelSize=(texts,perChar=7.6)=>({w:Math.round(texts.join(' ').length*perChar+28),h:26})
