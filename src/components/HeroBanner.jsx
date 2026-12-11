import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import '../styles/HeroBanner.css';
const banners = [
    ['Ready, set, race!', 'Discover exciting racing toys.', '/shop?category=RC%20Toys', 'car', '#101820'],
    ['Find a cuddly friend', 'Discover our soft toy collection.', '/shop?category=Soft%20Toys', 'bear', '#402a38'],
    ['Build something amazing', 'Creative play starts here.', '/shop?category=Building%20Sets', 'blocks', '#34264e'],
    ['Meet your robot heroes', 'Explore a world of futuristic fun.', '/shop?category=Action%20Figures', 'robot', '#171c48'],
];
export default function HeroBanner() {
    const [index, setIndex] = useState(0);
    const [cycle, setCycle] = useState(0);
    const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const start = useRef(null);
    const banner = banners[index];
    function move(delta) {
        setIndex(current => (current + delta + banners.length) % banners.length);
        setCycle(current => current + 1);
    }
    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReduced(media.matches);
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);
    useEffect(() => {
        banners.forEach((item) => {
            const image = new Image();
            image.src = `/images/hero/${item[3]}.webp`;
        });
    }, []);
    useEffect(() => {
        if (reduced)
            return;
        const timer = setTimeout(() => {
            setIndex(current => (current + 1) % banners.length);
            setCycle(current => current + 1);
        }, 3000);
        return () => clearTimeout(timer);
    }, [cycle, reduced]);
    return (<section className="hero-carousel animated-hero" aria-label="Homepage promotions" onTouchStart={event => {
            start.current = [event.touches[0].clientX, event.touches[0].clientY];
        }} onTouchCancel={() => { start.current = null; }} onTouchEnd={event => {
            if (!start.current)
                return;
            const dx = event.changedTouches[0].clientX - start.current[0];
            const dy = event.changedTouches[0].clientY - start.current[1];
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy))
                move(dx < 0 ? 1 : -1);
            start.current = null;
        }}>
            <div className="immersive-slide" style={{ "--scene-bg": banner[4] }}>
                <div className="immersive-copy">
                    <small>THE WORLD OF PLAY</small>
                    <h1>
    {banner[0]}
    </h1>
                    <p>
    {banner[1]}
    </p>
                    <Link className="primary" to={banner[2]}>
                        Shop now <ArrowRight size={18}/>
                    </Link>
                </div>
                <img className="immersive-scene" key={cycle} src={`/images/hero/${banner[3]}${reduced ? '-still' : ''}.webp`} alt="" draggable="false"/>
                <div className="immersive-shade"/>
                {!reduced && <div key={`progress-${cycle}`} className="immersive-progress"/>}
            </div>
            <button type="button" className="hero-arrow hero-prev" aria-label="Previous banner" onClick={() => move(-1)}>
                <ChevronLeft />
            </button>
            <button type="button" className="hero-arrow hero-next" aria-label="Next banner" onClick={() => move(1)}>
                <ChevronRight />
            </button>
            <div className="hero-controls">
                <div className="hero-dots">
                    {banners.map((item, i) => (<button type="button" key={item[3]} aria-label={`Banner ${i + 1}`} aria-pressed={index === i} className={index === i ? 'active' : ''} onClick={() => {
                setIndex(i);
                setCycle(current => current + 1);
            }}/>))}
                </div>
            </div>
        </section>);
}
