import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import '../styles/ProductImageSlider.css';
export default function ProductImageSlider({ images = [], name = 'Product' }) {
    const [index, setIndex] = useState(0), [hover, setHover] = useState(false), [reduced, setReduced] = useState(false);
    const touch = useRef(null);
    const n = images.length;
    useEffect(() => { const m = window.matchMedia('(prefers-reduced-motion: reduce)'); const update = () => setReduced(m.matches); update(); m.addEventListener('change', update); return () => m.removeEventListener('change', update); }, []);
    useEffect(() => {
        if (!hover || reduced || n < 2)
            return;
        const timer = setInterval(() => setIndex(i => (i + 1) % n), 1500);
        return () => clearInterval(timer);
    }, [hover, reduced, n]);
    const move = d => setIndex(i => (i + d + n) % n);
    if (!n)
        return <div className="product-slider">Image unavailable</div>;
    return <div className="product-slider" aria-label={`${name} image gallery`} onPointerEnter={e => {
            if (e.pointerType === 'mouse')
                setHover(true);
        }} onPointerLeave={e => {
            if (e.pointerType === 'mouse') {
                setHover(false);
                setIndex(0);
            }
        }} onTouchStart={e => touch.current = e.touches[0].clientX} onTouchCancel={() => touch.current = null} onTouchEnd={e => {
            if (touch.current === null)
                return;
            const d = touch.current - e.changedTouches[0].clientX;
            if (Math.abs(d) > 50)
                move(d > 0 ? 1 : -1);
            touch.current = null;
        }}>
 
    <div className="slider-track" style={{ transform: `translateX(-${(index % n) * 100}%)` }}>
        {images.map((src, i) => <div className="slider-image" key={i} aria-hidden={i !== index % n}>
            <img src={src} alt={`${name} — view ${i + 1}`} draggable={false}/>
        </div>)}
    </div>
 
    {n > 1 && <>
        <button className="slider-arrow prev" aria-label="Previous image" onClick={() => move(-1)}>
            <ChevronLeft size={20}/>
        </button>
        <button className="slider-arrow next" aria-label="Next image" onClick={() => move(1)}>
            <ChevronRight size={20}/>
        </button>
        <div className="slider-indicators">
            {images.map((_, i) => <button key={i} className={`slider-dot ${i === index % n ? 'active' : ''}`} aria-label={`View image ${i + 1}`} aria-pressed={i === index % n} onClick={() => setIndex(i)}/>)}
        </div>
    </>}
 
    </div>;
}
