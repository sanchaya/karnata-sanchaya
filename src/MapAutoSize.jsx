import { useEffect } from 'react'
import { useMap } from 'react-leaflet'

// Leaflet only knows its size at start. When the map is stretched to match a taller column, or the column's height changes,
// tell it to measure again so tiles fill the whole box.
export default function MapAutoSize(){
  const map=useMap()
  useEffect(()=>{
    const el=map.getContainer()
    if(typeof ResizeObserver==='undefined')return
    const observer=new ResizeObserver(()=>map.invalidateSize({animate:false}))
    observer.observe(el)
    return()=>observer.disconnect()
  },[map])
  return null
}
