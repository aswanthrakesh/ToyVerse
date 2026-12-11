import { ratingFor } from '../components/Reviews';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { products, money } from '../data/products';
import ProductCard from '../components/ProductCard';
export default function Shop() {
    const [params, setParams] = useSearchParams(), [sort, setSort] = useState('default'), [max, setMax] = useState(5000), [min, setMin] = useState(0), [brand, setBrand] = useState(''), [rating, setRating] = useState(0), [stock, setStock] = useState(false), [page, setPage] = useState(1), [drawer, setDrawer] = useState(false);
    const category = params.get('category') || '', age = params.get('age') || '', q = params.get('q') || '';
    const param = (key, value) => setParams(old => { const n = new URLSearchParams(old); value ? n.set(key, value) : n.delete(key); return n; });
    useEffect(() => setPage(1), [params, sort, max, min, brand, rating, stock]);
    let list = products.filter(p => (!category || p.category === category) && (!age || p.age === age) && (!brand || p.brand === brand) && `${p.name} ${p.category} ${p.brand}`.toLowerCase().includes(q.toLowerCase()) && p.price <= max && p.price >= min && ratingFor(p) >= rating && (!stock || p.stock > 0) && (!params.has('offers') || p.price < p.original) && (!params.has('new') || p.id >= 5) && (!params.has('best') || p.id <= 4));
    if (sort === 'low')
        list.sort((a, b) => a.price - b.price);
    if (sort === 'high')
        list.sort((a, b) => b.price - a.price);
    if (sort === 'rating')
        list.sort((a, b) => ratingFor(b) - ratingFor(a));
    const pages = Math.max(1, Math.ceil(list.length / 12)), current = Math.min(page, pages);
    const options = (key) => [...new Set(products.map(p => p[key]))];
    return <main className="wrap">
    
    <h1>
    {params.has("offers") ? "Lovely offers" : category || "Explore all toys"}
    </h1>
    <button className="primary mobile-filter" onClick={() => setDrawer(true)}>Filters</button>
    <div className="shop">
        {drawer && <button className="filter-overlay" aria-label="Close filters" onClick={() => setDrawer(false)}/>}
        <aside className={'catalog-filter ' + (drawer ? 'drawer-open' : '')}>
            <h3>Filters</h3>
            <button className="mobile-filter" onClick={() => setDrawer(false)}>Close filters ×</button>
            <label>Category<select value={category} onChange={e => param('category', e.target.value)}>
                    <option value="">All toys</option>
                    {options('category').map(c => <option key={c}>
                        {c}
                    </option>)}
                </select>
    </label>
            <label>Age<select value={age} onChange={e => param('age', e.target.value)}>
                    <option value="">All ages</option>
                    {options('age').map(c => <option key={c}>
                        {c}
                    </option>)}
                </select>
    </label>
            <label>Brand<select value={brand} onChange={e => setBrand(e.target.value)}>
                    <option value="">All brands</option>
                    {options('brand').map(c => <option key={c}>
                        {c}
                    </option>)}
                </select>
    </label>
            <label>Minimum price<input type="number" min="0" max={max} value={min} onChange={e => setMin(Math.max(0, +e.target.value))}/>
    </label>
            <label>Maximum price: {money(max)}
    <input type="range" min="100" max="5000" value={max} onChange={e => setMax(+e.target.value)}/>
    </label>
            <label>Rating<select value={rating} onChange={e => setRating(+e.target.value)}>
                    <option value="0">Any rating</option>
                    <option value="4">4+ stars</option>
                    <option value="4.5">4.5+ stars</option>
                </select>
    </label>
            <label>
                <span>
    <input type="checkbox" checked={stock} onChange={e => setStock(e.target.checked)}/> In stock only</span>
            </label>
            <button onClick={() => { setParams({}); setMax(5000); setMin(0); setBrand(''); setRating(0); setStock(false); setSort('default'); }}>Clear filters</button>
            <button className="primary mobile-filter" onClick={() => setDrawer(false)}>Show {list.length} toys</button>
        </aside>
        <section>
            <div className="section-title">
                <p>
    {list.length} toys {q && `matching “${q}”`}
    </p>
                <select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}>
                    <option value="default">Featured</option>
                    <option value="low">Price: low to high</option>
                    <option value="high">Price: high to low</option>
                    <option value="rating">Highest rated</option>
                </select>
            </div>
            <div className="products">
                {list.slice((current - 1) * 12, current * 12).map(p => <ProductCard key={p.id} p={p}/>)}
            </div>
            {!list.length && <p>No matching toys.</p>}
            <nav className="pagination" aria-label="Product pages">
                <button disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
                {Array.from({ length: pages }, (_, i) => <button key={i} aria-current={current === i + 1 ? 'page' : undefined} onClick={() => setPage(i + 1)}>
                    {i + 1}
                </button>)}
                <button disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
            </nav>
        </section>
    </div>
    </main>;
}
