import { quote, readSettings, readCoupons } from '../data/checkout';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, Trash2, Truck, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { money } from '../data/products';
import toast from 'react-hot-toast';
export default function Cart() {
    const { items, subtotal, add, remove, wish, toggle } = useStore();
    const blocked = items.some(p => p.qty > p.stock);
    const [coupon, setCoupon] = useState(() => sessionStorage.getItem('toy-checkout-coupon') || '');
    const [code, setCode] = useState(coupon);
    const q = quote(subtotal, 'standard', coupon), threshold = readSettings().freeThreshold;
    const apply = c => {
        c = c.trim().toUpperCase();
        if (!quote(subtotal, 'standard', c).discount)
            return toast.error('Coupon unavailable for this cart');
        setCoupon(c);
        sessionStorage.setItem('toy-checkout-coupon', c);
        toast.success('Coupon applied');
    };
    return <main className="wrap commerce-flow">
    <header className="flow-heading">
    <Link to="/shop">
    <ArrowLeft size={16}/> Continue exploring</Link>
    <h1>Your toy bag <ShoppingBag />
    </h1>
    <p>Little treasures, big adventures. {items.reduce((n, p) => n + p.qty, 0)} items in your bag.</p>
    </header>
    {!items.length ? <section className="flow-empty panel">
        <ShoppingBag size={64}/>
        <h2>Your bag is waiting for some fun!</h2>
        <p>Discover something wonderful in our toy collection.</p>
        <Link className="primary" to="/shop">Explore toys <ArrowRight size={18}/>
        </Link>
        </section> : <div className="cart-layout flow-layout">
        <section>
        <div className="shipping-meter">
        <Truck size={24}/>
        <div>
        <strong>
        {subtotal >= threshold ? 'You unlocked free standard delivery!' : `${money(threshold - subtotal)} away from free standard delivery`}
        </strong>
        <progress max={Math.max(1, threshold)} value={Math.min(subtotal, threshold)}/>
        </div>
        </div>
    {items.map(p => <article className="bag-item" key={p.id}>
            <Link to={'/product/' + p.id}>
            <img src={p.images[0]} alt={p.name}/>
            </Link>
            <div className="bag-info">
            <small>
            {p.category}
            </small>
            <Link to={'/product/' + p.id}>
            <h3>
            {p.name}
            </h3>
            </Link>
            <p>
            {money(p.price)} each</p>
                {p.qty > p.stock && <p className="stock-warning" role="alert">
                {p.stock === 0 ? "Out of stock — remove or save for later." : `Only ${p.stock} available — reduce quantity.`}
                </p>}
            <div className="bag-controls">
            <div className="quantity-control">
            <button aria-label={'Decrease ' + p.name} disabled={p.qty <= 1} onClick={() => add(p.id, -1)}>−</button>
            <b>
            {p.qty}
            </b>
            <button aria-label={'Increase ' + p.name} disabled={p.qty >= p.stock} onClick={() => add(p.id)}>+</button>
            </div>
            <button onClick={() => {
                    if (!wish.includes(p.id))
                        toggle(p.id);
                    remove(p.id);
                    toast.success('Saved to wishlist');
                }}>
            <Heart size={16}/> Save for later</button>
            <button onClick={() => { remove(p.id); toast.success('Item removed'); }}>
            <Trash2 size={16}/> Remove</button>
            </div>
            </div>
            <strong>
            {money(p.price * p.qty)}
            </strong>
            </article>)}
        </section>
        <aside className="flow-summary">
        <h2>Bag summary</h2>
        <div className="price-line">
        <span>Subtotal</span>
        <b>
        {money(subtotal)}
        </b>
        </div>
        <div className="price-line">
        <span>Discount</span>
        <b>−{money(q.discount)}
        </b>
        </div>
        <div className="price-line">
        <span>Standard delivery</span>
        <b>
        {q.deliveryFee ? money(q.deliveryFee) : 'FREE'}
        </b>
        </div>
        <form className="coupon-box" onSubmit={e => { e.preventDefault(); apply(code); }}>
        <label htmlFor="bag-coupon">Have a coupon?</label>
        <div>
        <input id="bag-coupon" value={code} onChange={e => setCode(e.target.value)} placeholder="Enter code"/>
        <button type="submit">Apply</button>
        </div>
            {coupon && <button type="button" onClick={() => { setCoupon(''); setCode(''); sessionStorage.removeItem('toy-checkout-coupon'); }}>Remove {coupon}
            </button>}
        <small>
        {readCoupons().filter(c => c.active).map(c => c.code).join(' · ')}
        </small>
        </form>
        <div className="price-line flow-total">
        <span>Estimated total</span>
        <b>
        {money(q.total)}
        </b>
        </div>
            {blocked ? <>
            <p className="stock-warning" role="alert">Resolve unavailable items before checkout.</p>
            <button className="primary flow-cta" disabled>Proceed to checkout</button>
            </> : <Link className="primary flow-cta" to="/checkout">Proceed to checkout <ArrowRight size={18}/>
            </Link>}
        <p className="flow-note">
        <ShieldCheck size={18}/> Checkout · No real charges</p>
        </aside>
        </div>}
    </main>;
}
