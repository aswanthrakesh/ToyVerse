import { ratingFor } from './Reviews';
import { useState, useRef, useEffect } from 'react';
import ProductImageSlider from './ProductImageSlider';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { money } from '../data/products';
import { useStore } from '../context/StoreContext';
export default function ProductCard({ p }) {
    const { add, toggle, wish, cart, compare, compareStart } = useStore();
    const nav = useNavigate();
    const [quick, setQuick] = useState(false);
    const dialog = useRef(null);
    useEffect(() => {
        if (quick && !dialog.current.open)
            dialog.current.showModal();
    }, [quick]);
    const available = Math.max(0, p.stock - (cart[p.id] || 0));
    const buy = (n = 1) => { add(p.id, n); toast.success('Added to cart'); };
    return <article className="product">
    <div className="product-top">
        <span className="discount">
    {Math.round(100 * (1 - p.price / p.original))}% OFF</span>
        <button className="heart" aria-label="Toggle wishlist" aria-pressed={wish.includes(p.id)} onClick={() => toggle(p.id)}>
            <Heart fill={wish.includes(p.id) ? '#f43f5e' : 'none'}/>
        </button>
    </div>
    <ProductImageSlider images={p.images} name={p.name}/>
    <Link to={'/product/' + p.id}>
        <small>
            {p.category}
        </small>
        <h3>
            {p.name}
        </h3>
    </Link>
    <small>★ {ratingFor(p)} · {p.brand} · {p.age} years</small>
    <small className={p.stock > 5 ? '' : 'stock-warning'}>
        {p.stock ? (p.stock <= 5 ? `Only ${p.stock} left` : 'In stock') : 'Out of stock'}
    </small>
    <p>
        <strong>
            {money(p.price)}
        </strong> 
        <del>
            {money(p.original)}
        </del>
    </p>
    <div className="card-tools">
        <button onClick={() => { setQuick(true); }}>Quick View</button>
        <button aria-pressed={compare.includes(p.id)} onClick={() => { compareStart(p.id); nav('/compare'); }}>
            {compare.includes(p.id) ? '✓ Compare' : 'Compare'}
        </button>
    </div>
    <button className="primary" disabled={!available} onClick={() => buy()}>
        {available ? 'Add to Cart' : p.stock ? 'Cart limit reached' : 'Out of stock'}
    </button>
    {quick && <dialog ref={dialog} className="quick-dialog" onClose={() => setQuick(false)}>
        <button className="close-quick" onClick={() => dialog.current.close()} aria-label="Close quick view">×</button>
        <div className="detail">
            <ProductImageSlider images={p.images} name={p.name}/>
            <div>
                <h2>
                    {p.name}
                </h2>
                <p>
        {p.category} · {p.brand}
        </p>
                <p>★ {ratingFor(p)} · Ages {p.age}
        </p>
                <h3>
                    {money(p.price)}
                </h3>
                <p className={!p.stock ? "stock-warning" : ""}>
        {p.stock ? `${available} available to add` : "Out of stock"}
        </p>
                <button className="primary" disabled={!available} onClick={() => buy()}>
        {available ? "Add to Cart" : p.stock ? "Cart limit reached" : "Out of stock"}
        </button>
                <p>
                    <button onClick={() => toggle(p.id)}>
                        {wish.includes(p.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                    </button>
                </p>
                <Link to={'/product/' + p.id} onClick={() => dialog.current.close()}>View full details →</Link>
            </div>
        </div>
    </dialog>}
    </article>;
}
