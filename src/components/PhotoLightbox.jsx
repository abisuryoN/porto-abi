import { useState } from 'react'
import { Maximize2 } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import BookViewer from './BookViewer'

export default function PhotoLightbox({ en, src, alt, width, height }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  return <>
    <button className="expand" aria-label={(en ? 'Expand image' : 'Perbesar gambar') + ' · ' + alt}
      aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async"/>
      <Maximize2 aria-hidden="true" size={18}/>
    </button>
    {open && <BookViewer photo={{src, alt}} labels={t.teaching.lightbox} onClose={() => setOpen(false)}/>}
  </>
}
