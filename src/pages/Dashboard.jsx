import { readReviews } from '../components/Reviews';
import { invoice } from '../data/invoice';
import { useState } from 'react';
import { Link, NavLink, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { Account } from './Auth';
import { money, products } from '../data/products';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';
import '../styles/Dashboard.css';
export const readAccount = (id, key, fallback = []) => {
    try {
        return JSON.parse(localStorage.getItem(`toy-${key}-${id}`)) ?? fallback;
    }
    catch {
        return fallback;
    }
};
const save = (id, key, value) => localStorage.setItem(`toy-${key}-${id}`, JSON.stringify(value));
const fields = ['Full name', 'Mobile number', 'PIN code', 'City', 'State', 'Complete address'];
function Addresses({ user }) {
    const [list, setList] = useState(() => readAccount(user.id, 'addresses'));
    const [edit, setEdit] = useState(null);
    function persist(next) { setList(next); save(user.id, 'addresses', next); }
    return <>
    <h2>My addresses</h2>
    <button className="primary" onClick={() => setEdit({ id: crypto.randomUUID(), 'Full name': user.name, 'Mobile number': user.mobile })}>Add address</button>
    {edit && <form className="dash-form" onSubmit={e => { e.preventDefault(); persist([...list.filter(a => a.id !== edit.id), { ...edit, default: edit.default || !list.some(a => a.default) }]); setEdit(null); toast.success('Address saved'); }}>
        {fields.map(f => <label key={f}>
            {f}
            <input required value={edit[f] || ''} pattern={f === 'Mobile number' ? '[0-9]{10}' : f === 'PIN code' ? '[0-9]{6}' : undefined} onChange={e => setEdit({ ...edit, [f]: e.target.value })}/>
        </label>)}
        <button className="primary">Save address</button>
        <button type="button" onClick={() => setEdit(null)}>Cancel</button>
    </form>}
    {list.map(a => <article className="panel" key={a.id}>
        <strong>
            {a['Full name']} 
            {a.default ? ' · Default' : ''}
        </strong>
        <p>
        {a['Complete address']}, {a.City}, {a.State} – {a['PIN code']}
        </p>
        <p>
            {a['Mobile number']}
        </p>
        <div className="dash-actions">
            <button onClick={() => setEdit(a)}>Edit</button>
            <button onClick={() => {
                const next = list.filter(x => x.id !== a.id);
                if (next.length && !next.some(x => x.default))
                    next[0] = { ...next[0], default: true };
                persist(next);
            }}>Delete</button>
            <button onClick={() => persist(list.map(x => ({ ...x, default: x.id === a.id })))}>Set default</button>
        </div>
    </article>)}
    </>;
}
function OrderList({ orders, tracking = false }) {
    const { cancel, add } = useStore();
    const { user } = useAuth();
    const reviewed = new Set(readReviews().filter(r => r.userId === user?.id).map(r => r.productId));
    const [query, setQuery] = useState('');
    return <>
    <h2>
        {tracking ? 'Track order' : 'My orders'}
    </h2>
    {tracking && <input aria-label="Order number" placeholder="Search your order number" value={query} onChange={e => setQuery(e.target.value)}/>} 
    {!orders.length && <p>No orders yet. <Link to="/shop">Shop now</Link>
        </p>}
    {orders.filter(o => !tracking || String(o.id).includes(query.trim())).map(o => <article className="panel journey-order" key={o.id}>
        <h3>Order #{o.id}
        </h3>
        <strong className="order-status" data-status={o.status || 'Placed'}>
        {o.status || 'Placed'}
        </strong>
        <p>
        {new Date(o.id).toLocaleDateString()} · {money(o.total)}
        </p>
        {o.items.map(p => <div className="dash-order-item" key={p.id}>
            <img src={p.images[0]} alt=""/>
            <Link to={'/product/' + p.id}>
                {p.name}
            </Link>
            <span>× {p.qty}
            </span>
            {o.status === 'Delivered' && <div className="order-review-actions">
                {reviewed.has(p.id) && <span className="reviewed-label">✓ Reviewed</span>}
                <Link className="review-compact" to={'/product/' + p.id + '#reviews'} state={{ reviewFrom: tracking ? '/account/tracking' : '/account/orders' }}>
                {reviewed.has(p.id) ? 'Edit review' : 'Rate & Review'}
                </Link>
            </div>}
        </div>)}
        {o.address && <p>Delivery: {Object.values(o.address).join(', ')}
            </p>}
        {<>
            <p>Order tracking — no actual shipment. Order status is updated by the store administrator.</p>
            {o.status === 'Cancelled' ? <strong>Cancelled</strong> : <div className="dash-track-scroll" tabIndex={0} aria-label="Order tracking timeline">
                <ol className="dash-track">
                    {['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'].map((stage, index, stages) => {
                        const current = Math.max(0, stages.indexOf(o.status));
                        const complete = index <= current;
                        return (<li key={stage} className={complete ? 'complete' : ''} aria-current={index === current ? 'step' : undefined}>
                                <span className="track-dot" aria-hidden="true">
                        {complete ? '✓' : index + 1}
                        </span>
                                <span className="track-label">
                        {stage}
                        </span>
                                {index === current && <span className="track-current">Current status</span>}
                            </li>);
                    })}
                </ol>
            </div>}
        </>}
        <div className="dash-actions">
            <button onClick={() => invoice(o)}>Download PDF invoice</button>
            <button onClick={() => {
                o.items.forEach(p => {
                    if (products.some(x => x.id === p.id && x.stock > 0))
                        add(p.id, p.qty);
                });
                toast('Only available quantities can be added to your cart');
            }}>Buy again</button>
            {(!o.status || o.status === 'Placed') && <button onClick={() => {
                    if (window.confirm('Cancel this order?'))
                        cancel(o.id);
                }}>Cancel order</button>}
        </div>
    </article>)}
    </>;
}
function Settings({ user }) {
    const { changePassword } = useAuth();
    const [prefs, setPrefs] = useState(() => readAccount(user.id, 'preferences', { offers: false, updates: true }));
    const [busy, setBusy] = useState(false);
    return <>
    <h2>Settings</h2>
    <form className="dash-form" onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget, d = new FormData(form), p = d.get('next');
            if (p !== d.get('confirm') || p.length < 8 || !/[A-Z]/.test(p) || !/[a-z]/.test(p) || !/\d/.test(p) || !/[^A-Za-z0-9]/.test(p))
                return toast.error('Passwords must match and meet strength requirements.');
            setBusy(true);
            try {
                await changePassword(d.get('current'), p);
                form.reset();
                toast.success('Password changed');
            }
            catch (err) {
                toast.error(err.message);
            }
            finally {
                setBusy(false);
            }
        }}>
        <h3>Change password</h3>
        {[['current', 'Current password'], ['next', 'New password'], ['confirm', 'Confirm new password']].map(([k, l]) => <label key={k}>
            {l}
            <input name={k} type="password" required autoComplete={k === 'current' ? 'current-password' : 'new-password'}/>
        </label>)}
        <small>8+ characters, uppercase, lowercase, number and symbol.</small>
        <button className="primary" disabled={busy}>Change password</button>
    </form>
    <h3>Notification preferences</h3>
    {[['offers', 'Promotional offers'], ['updates', 'Order updates']].map(([k, l]) => <label className="dash-check" key={k}>
        <input type="checkbox" checked={prefs[k]} onChange={e => { const next = { ...prefs, [k]: e.target.checked }; setPrefs(next); save(user.id, 'preferences', next); }}/>
        {l}
    </label>)}
    </>;
}
export default function Dashboard({ section: fixed }) {
    const { section: param } = useParams(), requested = fixed || param || 'profile', section = requested === 'tracking' ? 'orders' : requested === 'overview' ? 'profile' : requested;
    const { user, logout } = useAuth(), { orders, wish } = useStore(), nav = useNavigate();
    const mine = orders.filter(o => o.userId === user.id);
    const links = [['profile', 'My profile'], ['orders', 'My orders'], ['addresses', 'My addresses'], ['wishlist', 'My wishlist'], ['settings', 'Settings']];
    return <main className="wrap dashboard">
    <aside className="dash-sidebar">
        <h2>Hello, {user.name.split(' ')[0]}!</h2>
        {links.map(([k, l]) => <NavLink key={k} end to={k === 'overview' ? '/account' : '/account/' + k} className={section === k ? 'selected' : ''}>
            {l}
        </NavLink>)}
        <button onClick={() => { logout(); nav('/'); }}>Logout</button>
    </aside>
    <section className="dash-content" key={user.id + section}>
        {section === 'profile' ? <Account /> : section === 'addresses' ? <Addresses user={user}/> : section === 'orders' ? <OrderList orders={mine} tracking={false}/> : section === 'settings' ? <Settings user={user}/> : section === 'wishlist' ? <>
            <h2>My wishlist</h2>
            <div className="products">
                {products.filter(p => wish.includes(p.id)).map(p => <ProductCard key={p.id} p={p}/>)}
            </div>
            {!wish.length && <p>Your wishlist is empty.</p>}
        </> : <Link to="/account">Return to my profile</Link>}
    </section>
    </main>;
}
