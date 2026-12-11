import Admin from './pages/Admin';
import ScrollToTop from './components/ScrollToTop';
import { Star, Heart, Truck, ShieldCheck, ShoppingBag } from 'lucide-react';
import Reviews, { ratingFor } from './components/Reviews';
import Dashboard from './pages/Dashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage, RequireAuth, Account } from './pages/Auth';
import { useState } from 'react';
import ProductCard from './components/ProductCard';
import { Routes, Route, Link, useParams, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home, { worlds } from './pages/Home';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Checkout, { OrderSuccess } from './pages/Checkout';
import ProductImageSlider from './components/ProductImageSlider';
import { products, money } from './data/products';
function Details() {
    const { id } = useParams(), p = products.find(x => x.id === Number(id));
    const { add, cart, compareStart, wish, toggle } = useStore();
    const [photo, setPhoto] = useState(0);
    const [zoom, setZoom] = useState(false);
    const nav = useNavigate();
    return <main className="wrap">
    {p ? <div className="detail">
        <div className="premium-gallery" key={p.id}>
        <button className="photo-zoom" onClick={() => setZoom(true)} aria-label="Enlarge product image">
        <img className="detail-photo" src={p.images[photo % p.images.length]} alt={p.name}/>
        <span>Click to enlarge</span>
        </button>
        {zoom && <div className="zoom-overlay" role="dialog" aria-modal="true" aria-label="Enlarged product image" onClick={() => setZoom(false)} onKeyDown={e => {
                    if (e.key === "Escape")
                        setZoom(false);
                }}>
            <button autoFocus onClick={() => setZoom(false)} aria-label="Close image">×</button>
            <img src={p.images[photo % p.images.length]} alt={p.name}/>
            </div>}
        <div className="detail-thumbs">
            {p.images.map((src, i) => <button key={src} onClick={() => setPhoto(i)} aria-pressed={photo === i}>
            <img src={src} alt={`View ${i + 1}`}/>
            </button>)}
        </div>
        </div>
        <div className="detail-info">
            <Link to="/shop" className="detail-back">← All toys</Link>
            <small>
                {p.category}
            </small>
            <h1>
                {p.name}
            </h1>
            <p className="detail-rating">
        <Star size={17} fill="#dcc38a"/> {ratingFor(p)} / 5 · <a href="#reviews">Customer reviews</a>
        </p>
            <h2>
                {money(p.price)}
            </h2>
            <p>
        {p.description || "Explore this playful addition to your toy collection."}
        </p>
            <p className={"detail-stock " + (!p.stock ? "stock-warning" : "")}>
        {p.stock > 0 ? (p.stock <= 5 ? `Only ${p.stock} left in stock` : "In stock · Ready for play") : "Out of stock"}
        </p>
        <div className="detail-actions">
        <button className="primary" disabled={(cart[p.id] || 0) >= p.stock} onClick={() => add(p.id, 1)}>
        <ShoppingBag size={19}/> {!p.stock ? "Out of stock" : (cart[p.id] || 0) >= p.stock ? "Cart limit reached" : "Add to Cart"}
        </button>
        <button aria-label="Toggle wishlist" aria-pressed={wish.includes(p.id)} onClick={() => toggle(p.id)}>
        <Heart fill={wish.includes(p.id) ? "currentColor" : "none"}/>
        </button>
        </div>
        <div className="detail-perks">
        <span>
        <Truck /> Estimated delivery: 3–5 days</span>
        <span>
        <ShieldCheck /> Simulated checkout</span>
        </div>
        <dl className="detail-specs">
        <dt>Age group</dt>
        <dd>
        {p.age} years</dd>
        <dt>Category</dt>
        <dd>
        {p.category}
        </dd>
        <dt>Brand</dt>
        <dd>
        {p.brand}
        </dd>
        {[["Material", "material"], ["Dimensions", "dimensions"], ["Battery requirements", "battery"]].map(([label, key]) => <div className="spec-pair" key={key}>
            <dt>
            {label}
            </dt>
            <dd>
            {p[key] || "Not specified"}
            </dd>
            </div>)}
        </dl> 
            <button onClick={() => { compareStart(p.id); nav('/compare'); }}>Compare</button>
        </div>
    </div> : <p>Product not found.</p>}
    {p && <Reviews key={p.id} product={p}/>}
    {p && <section className="home-section">
        <h2>Related products</h2>
        <div className="products">
            {products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4).map(x => <ProductCard key={x.id} p={x}/>)}
        </div>
    </section>}
    </main>;
}
function Orders() {
    const { orders } = useStore();
    const { user } = useAuth();
    const mine = orders.filter(o => o.userId === user.id);
    return <main className="wrap">
    <h1>My orders</h1>
    {mine.length ? mine.map(o => <article className="panel" key={o.id}>
        <h3>Order #{o.id}
        </h3>
        <p>
            {o.items.map(p => `${p.name} × ${p.qty}`).join(', ')}
        </p>
        <strong>
            {money(o.total)}
        </strong>
    </article>) : <p>No orders yet.</p>}
    </main>;
}
function Categories() {
    const groups = [...new Set([...JSON.parse(localStorage.getItem("toy-extra-categories") || "[]"), ...products.map(p => p.category)])];
    const images = JSON.parse(localStorage.getItem("toy-category-images") || "{}");
    return <main className="wrap">
    <h1>Worlds of wonder</h1>
    <p>Find the perfect toy for every adventure.</p>
    <div className="category-grid">
        {groups.map(c => {
            const items = products.filter(p => p.category === c);
            return <Link className="category-tile" data-world={c} key={c} to={'/shop?category=' + encodeURIComponent(c)}>
            {(images[c] || items[0]?.images?.[0]) && <img src={images[c] || items[0]?.images?.[0]} alt={c}/>}
            <small>
                {c}
            </small>
            <h2>
                {(worlds[c]?.[0] || c)}
            </h2>
            <p>
                {(worlds[c]?.[1] || "Explore this collection.")}
            </p>
            <p>
            {items.length} toys to discover →</p>
        </Link>;
        })}
    </div>
    </main>;
}
function Compare() {
    const { compare, compareToggle } = useStore();
    const [q, setQ] = useState('');
    const list = compare.map(id => products.find(p => p.id === id)).filter(Boolean);
    const candidates = products.filter(p => !compare.includes(p.id) && `${p.name} ${p.category} ${p.brand}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(b.category === list[0]?.category) - Number(a.category === list[0]?.category));
    return <main className="wrap">
    <h1>Compare toys</h1>
    <p>Select up to four toys to compare side by side.</p>
    {list.length > 0 && <div className="compare-scroll">
        <table>
            <thead>
                <tr>
                    <th>Feature</th>
                    {list.map(p => <th key={p.id}>
                        <img src={p.images[0]} alt={p.name}/>
                        <Link to={'/product/' + p.id}>
                            {p.name}
                        </Link>
                        <button onClick={() => compareToggle(p.id)}>Remove</button>
                    </th>)}
                </tr>
            </thead>
            <tbody>
                {['price', 'category', 'brand', 'age', 'rating', 'stock'].map(k => <tr key={k}>
                    <th>
                        {k}
                    </th>
                    {list.map(p => <td key={p.id}>
                        {k === 'price' ? money(p[k]) : p[k]}
                    </td>)}
                </tr>)}
            </tbody>
        </table>
    </div>}
    <section className="home-section">
        <h2>
            {list.length ? 'Add another product' : 'Choose a product'}
        </h2>
        {list.length >= 4 ? <p>Remove a product to add another.</p> : <>
            <input className="compare-search" aria-label="Search products to compare" placeholder="Search by product, category or brand" value={q} onChange={e => setQ(e.target.value)}/>
            <div className="compare-picker">
                {candidates.map(p => <button key={p.id} onClick={() => compareToggle(p.id)}>
                    <img src={p.images[0]} alt=""/>
                    <span>
                        {p.name}
                        <small>
            {money(p.price)} · {p.category}
            </small>
                    </span>
                    <strong>+ Add</strong>
                </button>)}
            </div>
            {!candidates.length && <p>No matching products.</p>}
        </>}
    </section>
    <Link to="/shop">Continue shopping</Link>
    </main>;
}
function StoreLayout() {
    const admin = useLocation().pathname.startsWith("/admin");
    const { user } = useAuth();
    if (admin)
        return user?.role === 'ADMIN' ? <>
        <ScrollToTop />
        <Admin />
        </> : <Navigate to={user ? '/' : '/login'} replace state={{ from: '/admin' }}/>;
    return <>

        <ScrollToTop />
        <Navbar />
        <Routes>
            <Route path="/" element={<Home />}/>
            <Route path="/shop" element={<Shop />}/>
            <Route path="/product/:id" element={<Details />}/>
            <Route path="/categories" element={<Categories />}/>
            <Route path="/compare" element={<Compare />}/>
            <Route path="/cart" element={<Cart />}/>
            <Route path="/wishlist" element={<Wishlist />}/>
            <Route path="/checkout" element={<Checkout />}/>
            <Route path="/order-success/:id" element={<RequireAuth>
                <OrderSuccess />
            </RequireAuth>}/>
            <Route path="/orders" element={<RequireAuth>
                <Dashboard section="orders"/>
            </RequireAuth>}/>
            <Route path="/login" element={<AuthPage key="login" mode="login"/>}/>
            <Route path="/register" element={<AuthPage key="register" mode="register"/>}/>
            <Route path="/forgot-password" element={<AuthPage key="forgot" mode="forgot"/>}/>
            <Route path="/reset-password" element={<AuthPage key="reset" mode="reset"/>}/>
            <Route path="/account" element={<RequireAuth>
                <Dashboard />
            </RequireAuth>}/>
            <Route path="/account/:section" element={<RequireAuth>
                <Dashboard />
            </RequireAuth>}/>
            <Route path="*" element={<main className="wrap">
                <h1>Page not found</h1>
                <Link to="/">Return home</Link>
            </main>}/>
        </Routes>
        <Footer />
    </>;
}
export default function App() {
    return <AuthProvider>
    <StoreProvider>
    <StoreLayout />
    </StoreProvider>
    </AuthProvider>;
}
