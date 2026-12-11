import { quote, readSettings } from '../data/checkout';
import { useState, useEffect, useRef } from 'react';
import HeroBanner from '../components/HeroBanner';
import { Link } from 'react-router-dom';
import { Truck, Gift, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { products, money } from '../data/products';
import ProductCard from '../components/ProductCard';
export const worlds = { 'Soft Toys': ['Cuddle Corner', 'Soft friends for big feelings.'], 'RC Toys': ['Adventure Zone', 'Ready, set, explore!'], 'Building Sets': ['Little Builders', 'Dream it, then build it.'], 'Educational': ['Curiosity Lab', 'Little discoveries, big ideas.'], 'Action Figures': ['Hero Headquarters', 'Every hero has a story.'], 'Board Games': ['Family Funland', 'Make memories together.'], 'Baby Toys': ['Tiny Beginnings', 'First moments of wonder.'], 'Outdoor Toys': ['Wild & Free', 'The world is your playground.'] };
function Shelf({ title, list, to }) {
    return <section className="home-section">
    <div className="section-head">
        <h2>
            {title}
        </h2>
        <Link to={to}>Explore more <ArrowRight size={16}/>
    </Link>
    </div>
    <div className="products">
        {list.map(p => <ProductCard key={p.id} p={p}/>)}
    </div>
    </section>;
}
export default function Home() {
    const [surprise, setSurprise] = useState(null), [age, setAge] = useState(''), [interest, setInterest] = useState(''), [budget, setBudget] = useState(1500), [results, setResults] = useState(null);
    const resultRef = useRef(null);
    useEffect(() => {
        if (results !== null)
            resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [results]);
    const categoryImages = JSON.parse(localStorage.getItem("toy-category-images") || "{}");
    const groups = products.filter((p, i) => products.findIndex(x => x.category === p.category) === i);
    return <main className="wrap wonder-home">
    <div className="wonder-intro">
        <span>✦ A LITTLE MAGIC IN EVERY DAY ✦</span>
        <p>Welcome to the wonder of play.</p>
    </div>
    <HeroBanner />
    <div className="benefits">
        <span>
    <Truck /> Free delivery from ₹{readSettings().freeThreshold}
    </span>
        <span>
    <Gift /> Gifts for every occasion</span>
        <span>
    <ShieldCheck /> Easy checkout</span>
    </div>
    <section className="home-section">
        <div className="wonder-heading">
            <small>CHOOSE YOUR ADVENTURE</small>
            <h2>What shall we play today?</h2>
            <p>Little worlds, endless possibilities.</p>
        </div>
        <div className="wonder-worlds">
            {groups.map(p => <Link className="wonder-world" data-world={p.category} key={p.id} to={'/shop?category=' + encodeURIComponent(p.category)}>
                <img src={categoryImages[p.category] || p.images[0]} alt=""/>
                <div>
                    <small>
                        {p.category}
                    </small>
                    <h3>
                        {(worlds[p.category]?.[0] || p.category)}
                    </h3>
                    <p>
                        {(worlds[p.category]?.[1] || "Explore this collection.")}
                    </p>
                    <ArrowRight size={20}/>
                </div>
            </Link>)}
        </div>
    </section>
    <section className="wonder-discover">
        <div>
            <small>THE JOY OF DISCOVERY</small>
            <h2>What’s inside the magic box?</h2>
            <p>Let chance introduce you to a new favourite.</p>
            <button className="primary" onClick={() => { const pool = products.filter(p => p.stock > 0 && p.id !== surprise?.id); setSurprise(pool[Math.floor(Math.random() * pool.length)]); }}>
                <Sparkles size={18}/> 
                {surprise ? 'Surprise me again' : 'Surprise me'}
            </button>
        </div>
        <div className="wonder-reveal" aria-live="polite">
            {surprise ? <Link key={surprise.id} to={'/product/' + surprise.id}>
                <img src={surprise.images[0]} alt={surprise.name}/>
                <h3>
                    {surprise.name}
                </h3>
                <p>
        {money(surprise.price)} · Discover toy →</p>
            </Link> : <Gift size={110} strokeWidth={1.1}/>}
        </div>
    </section>
    <Shelf title="Little favourites, big smiles" list={products.slice(0, 4)} to="/shop?best=1"/>
    <section className="wonder-finder">
        <div>
            <small>THOUGHTFUL GIFTS</small>
            <h2>Find their perfect toy.</h2>
            <p>Tell us a little about your explorer.</p>
        </div>
        <form onSubmit={e => { e.preventDefault(); setResults(products.filter(p => p.stock > 0 && (!age || p.age === age) && (!interest || p.category === interest) && p.price <= budget).sort((a, b) => b.rating - a.rating).slice(0, 4)); }}>
            <label>Age<select value={age} onChange={e => setAge(e.target.value)}>
                    <option value="">Any age</option>
                    {['0–2', '3–5', '6–9', '10–12'].map(a => <option key={a}>
                        {a}
                    </option>)}
                </select>
    </label>
            <label>Interest<select value={interest} onChange={e => setInterest(e.target.value)}>
                    <option value="">Any interest</option>
                    {groups.map(p => <option key={p.category} value={p.category}>
                        {(worlds[p.category]?.[0] || p.category)}
                    </option>)}
                </select>
    </label>
            <label>Budget: {money(budget)}
    <input type="range" min="300" max="3000" step="100" value={budget} onChange={e => setBudget(+e.target.value)}/>
    </label>
            <button className="primary">Find my toy <ArrowRight size={18}/>
    </button>
        </form>
    </section>
    {results && <section ref={resultRef} className="home-section" aria-live="polite" style={{ scrollMarginTop: 100 }}>
        <h2>Picked for you</h2>
        {results.length ? <div className="products">
            {results.map(p => <ProductCard key={p.id} p={p}/>)}
        </div> : <p>No matches yet. Try a different age, interest or budget.</p>}
    </section>}
    <section className="home-section">
        <h2>Every age, a new adventure</h2>
        <div className="age-grid">
            {['0–2', '3–5', '6–9', '10–12'].map(a => <Link key={a} to={'/shop?age=' + encodeURIComponent(a)}>
        {a} years <ArrowRight />
        </Link>)}
        </div>
    </section>
    <Shelf title="Fresh from the toy box" list={products.slice(4, 8)} to="/shop?new=1"/>
    <section className="offer">
        <h2>Little treats, lovely prices.</h2>
        <p>Make room for more wonder.</p>
        <Link className="primary" to="/shop?offers=1">Explore offers</Link>
    </section>
    </main>;
}
