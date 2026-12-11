import { LayoutDashboard, Package, Layers, ShoppingBag, Users, Star, Ticket, Settings, Eye, Pencil, Trash2, ImageOff, IndianRupee, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { readCoupons, readSettings } from '../data/checkout';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { products, money } from '../data/products';
import { readReviews } from '../components/Reviews';
import '../styles/Admin.css';
const icons = { Dashboard: LayoutDashboard, Products: Package, Categories: Layers, Orders: ShoppingBag, Customers: Users, Reviews: Star, Coupons: Ticket, Settings };
function Photo({ src, alt = '', large = false }) {
    const [failed, setFailed] = useState('');
    return <div className={`admin-photo ${large ? 'large' : ''}`}>
        {src && failed !== src ? <img src={src} alt={alt} onError={() => setFailed(src)}/> : <span>
        <ImageOff size={22}/>
        {src ? 'Image unavailable' : 'No image'}
        </span>}
    </div>;
}
const stages = ['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
const read = (key, fallback = []) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    }
    catch {
        return fallback;
    }
};
function exportCsv(name, rows) {
    if (!rows.length)
        return;
    const cell = value => { const s = String(value ?? ''); return '"' + (/^[=+@\-\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""') + '"'; };
    const keys = Object.keys(rows[0]);
    const csv = [keys.map(cell).join(','), ...rows.map(row => keys.map(k => cell(row[k])).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name.toLowerCase()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function Admin() {
    const store = useStore();
    const auth = useAuth(), nav = useNavigate();
    const [coupons, setCoupons] = useState(readCoupons);
    const [settings, setSettings] = useState(readSettings);
    const [categoryDraft, setCategoryDraft] = useState(null);
    const [viewCategory, setViewCategory] = useState(null);
    const [customer, setCustomer] = useState(null);
    const [orderFilter, setOrderFilter] = useState('all');
    const [reviewRating, setReviewRating] = useState('all');
    const [stockFilter, setStockFilter] = useState('all');
    const [couponDraft, setCouponDraft] = useState(null);
    const [tab, setTab] = useState('Dashboard');
    const [query, setQuery] = useState('');
    const [draft, setDraft] = useState(null);
    const [revision, refresh] = useState(0);
    const { orders, catalog, inventory, saveProduct, deleteProduct, updateStatus } = store;
    const users = read('toy-demo-users');
    const reviews = readReviews();
    const delivered = orders.filter(o => o.status === 'Delivered');
    const categories = [...new Set([...read('toy-extra-categories'), ...catalog.map(p => p.category)])];
    const categoryImages = read('toy-category-images', {});
    const categoryPhoto = c => categoryImages[c] || catalog.find(p => p.category === c)?.images?.[0];
    const saveCategoryImages = value => { localStorage.setItem('toy-category-images', JSON.stringify(value)); refresh(n => n + 1); };
    const saveCategories = list => { localStorage.setItem('toy-extra-categories', JSON.stringify(list)); refresh(n => n + 1); };
    const saveCoupons = list => { localStorage.setItem('toy-coupons', JSON.stringify(list)); setCoupons(list); };
    const matches = value => String(value).toLowerCase().includes(query.toLowerCase());
    const orderTable = list => <div className="admin-table">
    <table>
    <thead>
    <tr>
    <th>Order</th>
    <th>Customer</th>
    <th>Total</th>
    <th>Status</th>
    <th>Action</th>
    </tr>
    </thead>
    <tbody>
        {list.map(o => <tr key={o.id}>
        <td>#{o.id}
        <small>
        {o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}
        </small>
        </td>
        <td>
        {users.find(u => u.id === o.userId)?.name || 'Customer'}
        </td>
        <td>
        {money(o.total)}
        </td>
        <td>
        {o.status || 'Placed'}
        </td>
        <td>
            {!['Delivered', 'Cancelled'].includes(o.status) && <>
            <button onClick={() => updateStatus(o.id, stages[stages.indexOf(o.status || 'Placed') + 1])}>Mark {stages[stages.indexOf(o.status || 'Placed') + 1]}
            </button>
            <button onClick={() => {
                    if (confirm('Cancel this order?'))
                        updateStatus(o.id, 'Cancelled');
                }}>Cancel</button>
            </>}
        </td>
        </tr>)}
    </tbody>
    </table>
    {!list.length && <p>No orders found.</p>}
    </div>;
    return <div className="admin-shell">
    <aside>
    <h2>ToyVerse <small>STORE MANAGEMENT</small>
    </h2>
        {Object.keys(icons).map(t => <button key={t} className={tab === t ? 'active' : ''} onClick={() => { setTab(t); setQuery(''); setDraft(null); setCustomer(null); setCategoryDraft(null); setViewCategory(null); setCouponDraft(null); }}>
        {(() => { const Icon = icons[t]; return <Icon size={19}/>; })()} {t}
        </button>)}
    <Link to="/">View store</Link>
    <button onClick={() => { auth.logout(); nav('/login'); }}>Sign out</button>
    </aside>
    <main>
    <header>
    <h1>
    {tab}
    </h1>
    {["Products", "Orders", "Customers"].includes(tab) && <button onClick={() => exportCsv(tab, tab === "Products" ? inventory.map(p => ({ id: p.id, name: p.name, category: p.category, price: p.price, stock: p.stock, active: p.active !== false })) : tab === "Orders" ? orders.map(o => ({ id: o.id, userId: o.userId, total: o.total, status: o.status })) : users.map(u => ({ id: u.id, name: u.name, email: u.email })))}>Export CSV</button>}
    <span className="admin-header-tag">Admin workspace</span>
    </header>
    {tab === 'Dashboard' && <>
        <p className="admin-subtitle">Welcome back. Here is your store at a glance.</p>
        <div className="admin-metrics">
            {[["Delivered revenue", money(delivered.reduce((n, o) => n + o.total, 0)), IndianRupee], ["Orders", orders.length, ShoppingBag], ["Products", catalog.length, Package], ["Customers", users.length, Users], ["Low stock", inventory.filter(p => p.stock > 0 && p.stock <= 5).length, AlertTriangle], ["Out of stock", inventory.filter(p => p.stock === 0).length, Package]].map(([k, v, Icon], i) => <article key={k} className={`metric metric-${i}`}>
                <Icon size={24}/>
            <small>
            {k}
            </small>
            <h2>
            {v}
            </h2>
            </article>)}
        </div>
        <h2>Order overview</h2>
        <div className="admin-metrics">
            {[...stages, 'Cancelled'].map((status, i) => <article className={`metric metric-${i}`} key={status}>
                <small>
            {status}
            </small>
            <h2>
            {orders.filter(o => (o.status || 'Placed') === status).length}
            </h2>
            </article>)}
        </div>
        <h2>Recent orders</h2>
        {orderTable(orders.slice(0, 5))}
        </>}
    {tab === 'Products' && <>
        <div className="admin-toolbar">
        <input placeholder="Search products" value={query} onChange={e => setQuery(e.target.value)}/>
        <select aria-label="Stock filter" value={stockFilter} onChange={e => setStockFilter(e.target.value)}>
            <option value="all">All stock</option>
        <option value="available">In stock</option>
        <option value="low">Low stock</option>
        <option value="out">Out of stock</option>
        </select>
        <button className="primary" onClick={() => setDraft({ id: Date.now(), name: '', category: categories[0] || 'Soft Toys', price: 0, original: 0, stock: 0, age: '3–5', brand: 'ToyVerse', rating: 0, images: [''], description: '' })}>Add product</button>
        </div>
            {draft && <form className="admin-editor" onSubmit={e => { e.preventDefault(); saveProduct({ ...draft, images: draft.images.filter(x => x?.trim()), original: Math.max(draft.price, draft.original || 0) }); setDraft(null); }}>
                {['name', 'category', 'brand', 'age', 'price', 'stock', 'material', 'dimensions', 'battery'].map(k => <label key={k}>
                {k}
                <input required={!["material", "dimensions", "battery"].includes(k)} type={['price', 'stock'].includes(k) ? 'number' : 'text'} min="0" step="1" value={draft[k] ?? ""} onChange={e => setDraft({ ...draft, [k]: ['price', 'stock'].includes(k) ? Number(e.target.value) : e.target.value })}/>
                </label>)}
            <label className="admin-wide">Description<textarea value={draft.description || ''} onChange={e => setDraft({ ...draft, description: e.target.value })}/>
            </label>
            {[0, 1, 2].map(i => <label className="admin-wide admin-image-field" key={i}>
                <Photo src={draft.images[i]} large/>
                <span>Image {i + 1}
                <input required={i === 0} value={draft.images[i] || ''} placeholder="Image URL or local path" onChange={e => { const images = [...draft.images]; images[i] = e.target.value; setDraft({ ...draft, images }); }}/>
                </span>
            </label>)}
            <button className="primary">Save product</button>
            <button type="button" onClick={() => setDraft(null)}>Cancel</button>
            </form>}
        <div className="admin-table">
        <table>
        <thead>
        <tr>
        <th>Product</th>
        <th>Category</th>
        <th>Price</th>
        <th>Available stock</th>
        <th>Actions</th>
        </tr>
        </thead>
        <tbody>
            {inventory.filter(p => matches(p.name + ' ' + p.category) && (stockFilter === 'all' || (stockFilter === 'available' && p.stock > 0) || (stockFilter === 'low' && p.stock > 0 && p.stock <= 5) || (stockFilter === 'out' && p.stock === 0))).map(p => <tr key={p.id}>
            <td>
            <div className="admin-product">
            <Photo src={p.images?.[0]} alt={p.name}/>
            <strong>
            {p.name}
            {p.active === false && <small>Inactive</small>}
            </strong>
            </div>
            </td>
            <td>
            {p.category}
            </td>
            <td>
            {money(p.price)}
            </td>
            <td>
            <span className={`admin-stock ${p.stock === 0 ? "out" : p.stock <= 5 ? "low" : "available"}`}>
            {p.stock} · {p.stock === 0 ? "Out of stock" : p.stock <= 5 ? "Low stock" : "In stock"}
            </span>
            </td>
            <td>
            <Link className="admin-action" to={`/product/${p.id}`}>
            <Eye size={16}/> View</Link>
            <button onClick={() => { setDraft({ ...catalog.find(x => x.id === p.id) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit / stock</button>
            <button onClick={() => saveProduct({ ...catalog.find(x => x.id === p.id), active: p.active === false })}>
            {p.active === false ? "Activate" : "Deactivate"}
            </button>
            <button onClick={() => {
                    if (confirm('Remove this product from the store?'))
                        deleteProduct(p.id);
                }}>Delete</button>
            </td>
            </tr>)}
        </tbody>
        </table>
        </div>
        <small>Stock editor uses total supplied units before order deductions.</small>
        </>}
    {tab === 'Orders' && <>
        <input placeholder="Search order ID or customer" value={query} onChange={e => setQuery(e.target.value)}/>
        <select aria-label="Order status" value={orderFilter} onChange={e => setOrderFilter(e.target.value)}>
        <option value="all">All statuses</option>
            {[...stages, "Cancelled"].map(s => <option key={s}>
            {s}
            </option>)}
        </select>
        {orderTable(orders.filter(o => (orderFilter === "all" || (o.status || "Placed") === orderFilter) && matches(o.id + ' ' + (users.find(u => u.id === o.userId)?.name || ''))))}
        </>}
    {tab === 'Categories' && viewCategory && <section className="admin-category-detail">
        <button className="admin-action" onClick={() => setViewCategory(null)}>← Back to Categories</button>
        <div className="admin-category">
            <Photo src={categoryPhoto(viewCategory)} alt={viewCategory} large/>
            <h2>
        {viewCategory}
        </h2>
            <p>
        {catalog.filter(p => p.category === viewCategory).length} products</p>
        </div>
        <div className="admin-category-grid">
            {catalog.filter(p => p.category === viewCategory).map(p => <article className="admin-category" key={p.id}>
                <Photo src={p.images?.[0]} alt={p.name} large/>
                <h3>
            {p.name}
            </h3>
                <p>
            {money(p.price)} · Stock: {products.find(x => x.id === p.id)?.stock ?? p.stock}
            </p>
                <button onClick={() => { setTab('Products'); setDraft({ ...p }); setViewCategory(null); window.scrollTo(0, 0); }}>Edit product</button>
            </article>)}
        </div>
    </section>}
    {tab === 'Categories' && !viewCategory && <>
        <button className="primary" onClick={() => setCategoryDraft({ name: '', image: '', old: '' })}>Add category</button>
        {categoryDraft && <form className="admin-editor" onSubmit={e => {
                    e.preventDefault();
                    const name = categoryDraft.name.trim(), old = categoryDraft.old;
                    if (!name || categories.some(c => c !== old && c.toLowerCase() === name.toLowerCase()))
                        return alert('Enter a unique category name');
                    if (old && old !== name)
                        store.renameCategory(old, name);
                    saveCategories(old ? categories.map(c => c === old ? name : c) : [...categories, name]);
                    const images = { ...categoryImages };
                    if (old)
                        delete images[old];
                    images[name] = categoryDraft.image.trim();
                    saveCategoryImages(images);
                    setCategoryDraft(null);
                }}>
            <label>Category name<input required value={categoryDraft.name} onChange={e => setCategoryDraft({ ...categoryDraft, name: e.target.value })}/>
            </label>
            <label className="admin-wide admin-image-field">
            <Photo src={categoryDraft.image} large/>
            <span>Image URL<input value={categoryDraft.image} onChange={e => setCategoryDraft({ ...categoryDraft, image: e.target.value })}/>
            </span>
            </label>
            <button className="primary">Save category</button>
            <button type="button" onClick={() => setCategoryDraft(null)}>Cancel</button>
        </form>}
        <div className="admin-category-grid">
            {categories.map(c => <article key={c} className="admin-category">
                <Photo src={categoryPhoto(c)} alt={c} large/>
                <h3>
            {c}
            </h3>
            <p>
            {catalog.filter(p => p.category === c).length} products</p>
                <button className="admin-action" onClick={() => { setViewCategory(c); setCategoryDraft(null); window.scrollTo(0, 0); }}>View</button>
                <button onClick={() => setCategoryDraft({ name: c, old: c, image: categoryPhoto(c) || '' })}>Edit</button>
                <button disabled={catalog.some(p => p.category === c)} onClick={() => {
                    if (confirm('Delete empty category?')) {
                        saveCategories(categories.filter(x => x !== c));
                        const images = { ...categoryImages };
                        delete images[c];
                        saveCategoryImages(images);
                    }
                }}>Delete</button>
            </article>)}
        </div>
    </>}
    {tab === 'Coupons' && <>
        <button className="primary" onClick={() => setCouponDraft({ code: '', type: 'percent', value: 10, min: 0, max: 0, active: true })}>Add coupon</button>
            {couponDraft && <form className="admin-editor" onSubmit={e => {
                    e.preventDefault();
                    const c = { ...couponDraft, code: couponDraft.code.trim().toUpperCase() };
                    if (!c.code || coupons.some(x => x.code === c.code && x.code !== couponDraft.oldCode))
                        return alert('Enter a unique code');
                    saveCoupons([...coupons.filter(x => x.code !== couponDraft.oldCode), c]);
                    setCouponDraft(null);
                }}>
            <label>Code<input required value={couponDraft.code} onChange={e => setCouponDraft({ ...couponDraft, code: e.target.value })}/>
            </label>
            <label>Type<select value={couponDraft.type} onChange={e => setCouponDraft({ ...couponDraft, type: e.target.value })}>
            <option value="percent">Percentage</option>
            <option value="fixed">Fixed amount</option>
            </select>
            </label>
                {['value', 'min', 'max'].map(k => <label key={k}>
                {k}
                <input required type="number" min={k === 'value' ? 1 : 0} max={k === 'value' && couponDraft.type === 'percent' ? 100 : undefined} value={couponDraft[k]} onChange={e => setCouponDraft({ ...couponDraft, [k]: Number(e.target.value) })}/>
                </label>)}
            <button className="primary">Save coupon</button>
            <button type="button" onClick={() => setCouponDraft(null)}>Cancel</button>
            </form>}
        <div className="admin-table">
        <table>
        <thead>
        <tr>
        <th>Code</th>
        <th>Discount</th>
        <th>Minimum</th>
        <th>Status</th>
        <th>Actions</th>
        </tr>
        </thead>
        <tbody>
            {coupons.map(c => <tr key={c.code}>
            <td>
            {c.code}
            </td>
            <td>
            {c.value}
            {c.type === 'percent' ? '%' : ' INR'}
            </td>
            <td>
            {money(c.min)}
            </td>
            <td>
            {c.active ? 'Active' : 'Inactive'}
            </td>
            <td>
            <button onClick={() => setCouponDraft({ ...c, oldCode: c.code })}>Edit</button>
            <button onClick={() => saveCoupons(coupons.map(x => x.code === c.code ? { ...x, active: !x.active } : x))}>
            {c.active ? 'Deactivate' : 'Activate'}
            </button>
            <button onClick={() => {
                    if (confirm('Delete coupon?'))
                        saveCoupons(coupons.filter(x => x.code !== c.code));
                }}>Delete</button>
            </td>
            </tr>)}
        </tbody>
        </table>
        </div>
        </>}
    {tab === 'Customers' && <>
        <input placeholder="Search customers" value={query} onChange={e => setQuery(e.target.value)}/>
        <div className="admin-table">
        <table>
        <thead>
        <tr>
        <th>Name</th>
        <th>Email</th>
        <th>Orders</th>
        <th>Action</th>
        </tr>
        </thead>
        <tbody>
            {users.filter(u => matches(u.name + ' ' + u.email)).map(u => <tr key={u.id}>
            <td>
            {u.name}
            </td>
            <td>
            {u.email}
            </td>
            <td>
            {orders.filter(o => o.userId === u.id).length}
            </td>
            <td>
            <button onClick={() => setCustomer(u)}>
            <Eye size={16}/> View</button>
            </td>
            </tr>)}
        </tbody>
        </table>
        </div>
        {customer && <section className="admin-review">
            <button onClick={() => setCustomer(null)}>Close details</button>
            <h2>
            {customer.name}
            </h2>
            <p>
            {customer.email} · {customer.mobile}
            </p>
            <h3>Delivered spending: {money(delivered.filter(o => o.userId === customer.id).reduce((n, o) => n + o.total, 0))}
            </h3>
            <h3>Saved addresses</h3>
                {read(`toy-addresses-${customer.id}`).map((a, i) => <p key={i}>
                {Object.entries(a).filter(([k]) => k !== 'id').map(([, v]) => v).join(', ')}
                </p>)}
            <h3>Order history</h3>
            {orderTable(orders.filter(o => o.userId === customer.id))}
        </section>}
    </>}
    {tab === 'Reviews' && <>
        <input placeholder="Search product or reviewer" value={query} onChange={e => setQuery(e.target.value)}/>
        <select aria-label="Review rating" value={reviewRating} onChange={e => setReviewRating(e.target.value)}>
        <option value="all">All ratings</option>
            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>
            {n} stars</option>)}
        </select>
        {reviews.filter(r => (reviewRating === "all" || Number(reviewRating) === r.stars) && matches(`${catalog.find(p => p.id === r.productId)?.name || r.productId} ${r.name}`)).map(r => {
                const related = delivered.filter(o => o.userId === r.userId && o.items.some(i => i.id === r.productId));
                const p = catalog.find(p => p.id === r.productId) || related[0]?.items.find(i => i.id === r.productId);
                return <article className="admin-review" key={r.userId + '-' + r.productId}>
                <div className="admin-product">
                <Photo src={p?.images?.[0]} alt={p?.name}/>
                <div>
                <strong>
                {p?.name || 'Removed product'}
                </strong>
                <p>
                {p?.category} · ID {r.productId} {p && '· ' + money(p.price)}
                </p>
                {catalog.some(x => x.id === r.productId) && <Link to={`/product/${r.productId}`}>View product</Link>}
                </div>
                </div>
                <hr />
                <strong>
                {r.name} · Verified purchase</strong>
                <p className="admin-stars">
                {'★'.repeat(r.stars)}
                {'☆'.repeat(5 - r.stars)}
                </p>
                <p>
                {r.comment}
                </p>
                <small>Delivered orders: {related.map(o => '#' + o.id).join(', ')}
                </small>
                <button onClick={() => {
                        if (confirm('Remove this review?')) {
                            localStorage.setItem('toyverse-customer-reviews', JSON.stringify(read('toyverse-customer-reviews').filter(x => !(x.userId === r.userId && x.productId === r.productId))));
                            refresh(revision + 1);
                        }
                    }}>Remove review</button>
            </article>;
            })}
        {!reviews.length && <p>No verified reviews yet.</p>}
    </>}
    {tab === 'Settings' && <form className="admin-editor" onSubmit={e => { e.preventDefault(); localStorage.setItem('toy-settings', JSON.stringify(settings)); alert('Settings saved'); }}>
            {['standardFee', 'freeThreshold'].map(k => <label key={k}>
            {({ standardFee: 'Standard delivery fee', expressFee: 'Express delivery fee', freeThreshold: 'Free delivery threshold' })[k]}
            <input required type="number" min="0" value={settings[k]} onChange={e => setSettings({ ...settings, [k]: Number(e.target.value) })}/>
            </label>)}
        <button className="primary">Save settings</button>
        </form>}
    </main>
    </div>;
}
