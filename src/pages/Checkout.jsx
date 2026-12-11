import { AuthPage } from './Auth';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { readAccount } from './Dashboard';
import { useNavigate, Link, useParams, Navigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { money } from '../data/products';
import { quote, readCoupons } from '../data/checkout';
import { invoice } from '../data/invoice';
import { Banknote, Smartphone, CreditCard, LockKeyhole, MapPin, CheckCircle, ArrowRight, ArrowLeft, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import '../styles/Checkout.css';
const fields = ['Full name', 'Email', 'Mobile number', 'PIN code', 'City', 'State', 'Complete address'];
function Summary({ items, subtotal, delivery = 'standard', coupon = '', setCoupon }) {
    const [code, setCode] = useState(coupon);
    const q = quote(subtotal, delivery, coupon);
    return <aside className="panel checkout-summary">
    <h2>Order summary</h2>
    {items.map(p => <div className="summary-item" key={p.id}>
        <img src={p.images[0]} alt=""/>
        <div>
        <strong>
        {p.name}
        </strong>
        <small>Qty {p.qty}
        </small>
        </div>
        <b>
        {money(p.price * p.qty)}
        </b>
        </div>)}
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
    <span>Delivery</span>
    <b>
    {q.deliveryFee ? money(q.deliveryFee) : "FREE"}
    </b>
    </div>
    {setCoupon && <>
        <label>Coupon code<input value={code} onChange={e => setCode(e.target.value)} placeholder="TOY10"/>
        </label>
        <button type="button" onClick={() => {
                const c = code.trim().toUpperCase();
                if (!quote(subtotal, delivery, c).discount)
                    return toast.error('Invalid coupon or minimum spend not met');
                setCoupon(c);
                sessionStorage.setItem("toy-checkout-coupon", c);
                toast.success('Coupon applied');
            }}>Apply</button>
        {coupon && <button type="button" onClick={() => { setCoupon(''); setCode(''); sessionStorage.removeItem('toy-checkout-coupon'); }}>Remove {coupon}
            </button>}
        <small>
        {readCoupons().filter(c => c.active).map(c => c.code + ' · min ' + money(c.min)).join(' | ')}
        </small>
    </>}
    <h3>Total: {money(q.total)}
    </h3>
    </aside>;
}
function Steps({ step }) {
    return <ol className="checkout-steps">
    {['Account', 'Address', 'Payment'].map((s, i) => <li key={s} className={i <= step ? 'active' : ''} aria-current={i === step ? 'step' : undefined}>
        <span>
        {i < step ? "✓" : i + 1}
        </span>
        {s}
        </li>)}
    </ol>;
}
function DeliveryCheckout() {
    const { items, subtotal, place } = useStore(), { user } = useAuth(), nav = useNavigate();
    const addresses = readAccount(user.id, 'addresses');
    const initial = addresses.find(a => a.default);
    const base = { 'Full name': user.name, Email: user.email, 'Mobile number': user.mobile };
    const [address, setAddress] = useState({ ...base, ...initial });
    const [selected, setSelected] = useState(initial?.id || '');
    const [step, setStep] = useState(1), [payment, setPayment] = useState('COD'), [coupon, setCoupon] = useState(() => sessionStorage.getItem('toy-checkout-coupon') || '');
    const delivery = 'standard';
    return <main className="wrap premium-checkout commerce-flow">
    <header className="flow-heading">
    <Link to="/cart">
    <ArrowLeft size={16}/> Back to bag</Link>
    <h1>Make play happen.</h1>
    <p>Complete your order in a few easy steps.</p>
    </header>
    <Steps step={step}/>
    <div className="cart-layout">
        <section className="panel checkout-stage">
            {step === 1 ? <form onSubmit={e => { e.preventDefault(); setStep(2); }}>
                <h2>Delivery address</h2>
                {addresses.length > 0 && <div className="saved-addresses">
                {addresses.map(a => <button type="button" key={a.id} className={selected === a.id ? 'chosen' : ''} onClick={() => { setSelected(a.id); setAddress({ ...base, ...a }); }}>
                <MapPin size={20}/>
                <strong>
                {a['Full name']}
                </strong>
                <span>
                {a['Complete address']}, {a.City}
                </span>
                </button>)}
            <button type="button" onClick={() => { setSelected(''); setAddress(base); }}>+ New address</button>
            </div>}
                <div className="address-fields">
            {fields.map((f, i) => <label key={f}>
                    {f}
                    <input required value={address[f] || ''} type={i === 1 ? 'email' : i === 2 ? 'tel' : 'text'} pattern={i === 2 ? '[0-9]{10}' : i === 3 ? '[0-9]{6}' : undefined} onChange={e => setAddress({ ...address, [f]: e.target.value })}/>
                </label>)}
                </div>
        <button className="primary flow-cta">Continue to payment <ArrowRight size={18}/>
        </button>
        </form> : <>
                <h2>Payment method</h2>
                {[['COD', 'Cash on delivery', Banknote, 'Pay when your toys arrive'], ['UPI', 'UPI (simulation)', Smartphone, 'Simulate a UPI payment'], ['CARD', 'Debit / credit card (simulation)', CreditCard, 'Simulate a card payment']].map(([v, l, Icon, hint]) => <label className={'checkout-radio payment-option ' + (payment === v ? 'selected' : '')} key={v}>
                    <input type="radio" name="payment" checked={payment === v} onChange={() => setPayment(v)}/>
                    <Icon size={26}/>
            <span>
            <strong>
            {l}
            </strong>
            <small>
            {hint}
            </small>
            </span>
                </label>)}
                <div className="payment-notice">
        <LockKeyhole size={18}/> {payment === "COD" ? "Pay on delivery." : "Payment simulation — no actual charge."} No real payment details are collected.</div>
                <div className="checkout-nav-actions">
                    <button type="button" onClick={() => setStep(1)}>Back</button>
                <button className="primary" disabled={items.some(p => p.qty > p.stock)} onClick={() => {
                const id = place(Object.fromEntries(fields.map(f => [f, address[f]])), { delivery, payment, coupon });
                if (id) {
                    sessionStorage.removeItem('toy-checkout-coupon');
                    nav('/order-success/' + id);
                }
                else
                    toast.error('Stock changed. Please check your cart.');
            }}>Place order</button>
        </div>
            </>}
        </section>
        <Summary {...{ items, subtotal, delivery, coupon, setCoupon }}/>
    </div>
    </main>;
}
export default function Checkout() {
    const { user } = useAuth(), { items, subtotal } = useStore();
    const [auth, setAuth] = useState({ mode: 'login', email: '' });
    if (!items.length)
        return <main className="wrap premium-checkout commerce-flow">
    <header className="flow-heading">
        <Link to="/cart">
        <ArrowLeft size={16}/> Back to bag</Link>
        <h1>Make play happen.</h1>
        <p>Complete your order in a few easy steps.</p>
        </header>
    <Link to="/shop">Your cart is empty. Shop now.</Link>
        </main>;
    if (user?.role === "ADMIN")
        return <Navigate to="/admin" replace/>;
    if (items.some(p => p.qty > p.stock))
        return <main className="wrap commerce-flow">
        <section className="panel flow-empty">
        <h1>Stock has changed</h1>
        <p className="stock-warning" role="alert">Some items are unavailable or exceed available stock. Update your cart before placing an order.</p>
        <Link className="primary" to="/cart">Return to cart</Link>
        </section>
        </main>;
    if (user)
        return <DeliveryCheckout key={user.id}/>;
    return <main className="wrap premium-checkout commerce-flow">
    <header className="flow-heading">
    <Link to="/cart">
    <ArrowLeft size={16}/> Back to bag</Link>
    <h1>Make play happen.</h1>
    <p>Complete your order in a few easy steps.</p>
    </header>
    <Steps step={0}/>
    <div className="cart-layout checkout-guest">
        <AuthPage key={auth.mode} mode={auth.mode} initialEmail={auth.email} embedded onMode={(mode, email) => setAuth({ mode, email })}/>
        <Summary items={items} subtotal={subtotal} coupon={sessionStorage.getItem("toy-checkout-coupon") || ""}/>
    </div>
    </main>;
}
export function OrderSuccess() {
    const { id } = useParams(), { user } = useAuth(), { orders } = useStore();
    const o = orders.find(x => String(x.id) === id && x.userId === user?.id);
    return <main className="wrap">
    <section className="panel flow-success">
    <CheckCircle size={64}/>
    <h1>
            {o ? 'Order placed successfully!' : 'Order not found'}
        </h1>
        {o && <>
            <p>Order #{o.id} · {money(o.total)}
        </p>
        <div className="success-items">
        {o.items.map(p => <img key={p.id} src={p.images[0]} alt={p.name}/>)}
        </div>
        <Link className="primary flow-cta" to="/account/orders">
        <Package size={20}/> Track your order</Link>
            <p>No payment or shipment occurred.</p>
            <button className="primary" onClick={() => invoice(o)}>Download PDF invoice</button>
        </>} <Link to="/account/orders">My orders</Link> · <Link to="/shop">Continue shopping</Link>
    </section>
    </main>;
}
