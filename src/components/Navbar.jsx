import { quote, readSettings } from '../data/checkout';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Heart, ShoppingCart, Search, Menu, User, Gift } from 'lucide-react';
import { products, money } from '../data/products';
import { useStore } from '../context/StoreContext';
export default function Navbar() {
    const { cart, wish } = useStore(), nav = useNavigate();
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false), [q, setQ] = useState('');
    const [suggest, setSuggest] = useState(false);
    const suggestions = q.trim() ? products.filter(p => `${p.name} ${p.category} ${p.brand}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
    const accountRef = useRef(null);
    const location = useLocation();
    useEffect(() => {
        if (accountRef.current)
            accountRef.current.open = false;
    }, [location]);
    return <header>
    <div className="announcement">Free delivery on orders ₹{readSettings().freeThreshold} and above!</div>
    <div className="nav wrap">
        <Link className="logo" to="/">
    <Gift /> ToyVerse<span>.</span>
    </Link>
        <form className="search" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget))
        setSuggest(false); }} onSubmit={e => { e.preventDefault(); nav('/shop?q=' + encodeURIComponent(q)); setOpen(false); setSuggest(false); }}>
            <input value={q} onChange={e => { setQ(e.target.value); setSuggest(true); }} onFocus={() => setSuggest(true)} onBlur={e => { if (!e.currentTarget.form?.contains(e.relatedTarget))
        setSuggest(false); }} onKeyDown={e => {
            if (e.key === "Escape")
                setSuggest(false);
        }} placeholder="Find your next favourite toy" aria-label="Search toys"/>
            <button aria-label="Search">
                <Search />
            </button>
            {suggest && q.trim() && <div className="search-suggestions">
            {suggestions.length ? suggestions.map(p => <Link key={p.id} to={`/product/${p.id}`} onMouseDown={e => e.preventDefault()} onClick={() => { setSuggest(false); setQ(""); }}>
            <img src={p.images[0]} alt=""/>
            <span>
            {p.name}
            <small>
            {p.category} · {money(p.price)}
            </small>
            </span>
            </Link>) : <p>No matching toys</p>}
        </div>}
        </form>
        <div className="nav-actions">
            {user ? <details ref={accountRef} className="account-menu">
                <summary aria-label="Account menu">
                    <User />
                    <span className="account-name">
                        {user.name.split(" ")[0]}
                    </span>
                </summary>
                <div>
                    {user.role === "ADMIN" ? <Link to="/admin">Admin dashboard</Link> : <Link to="/account">My account</Link>}
                    {user.role === "ADMIN" ? <Link to="/">View store</Link> : <Link to="/orders">My orders</Link>}
                    <button onClick={() => { logout(); nav("/"); }}>Sign out</button>
                </div>
            </details> : <Link to="/login" aria-label="Account">
                <User />
                <span className="account-name">Account</span>
            </Link>}
            <Link to="/wishlist" aria-label="Wishlist">
                <Heart />
                <b>
                    {wish.length}
                </b>
            </Link>
            <Link to="/cart" aria-label="Cart">
                <ShoppingCart />
                <b>
                    {Object.values(cart).reduce((a, b) => a + b, 0)}
                </b>
            </Link>
            <button className="menu" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
                <Menu />
            </button>
        </div>
    </div>
    <nav className={open ? 'navlinks open' : 'navlinks'} onClick={() => setOpen(false)}>
        <NavLink to="/">Home</NavLink>
        <Link to="/shop">Shop</Link>
        <NavLink to="/categories">Categories</NavLink>
        <Link to="/shop?new=1">New Arrivals</Link>
        <Link to="/shop?best=1">Best Sellers</Link>
        <Link to="/shop?offers=1">Offers</Link>
    </nav>
    </header>;
}
