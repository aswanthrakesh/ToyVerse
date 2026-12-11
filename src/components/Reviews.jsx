import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import toast from 'react-hot-toast';
const key = 'toyverse-customer-reviews';
export function readReviews() {
    try {
        const orders = JSON.parse(localStorage.getItem('toy-orders')) || [];
        return (JSON.parse(localStorage.getItem(key)) || []).filter(r => orders.some(o => o.userId === r.userId && o.status === 'Delivered' && o.items.some(i => i.id === r.productId)));
    }
    catch {
        return [];
    }
}
export function ratingFor(product) {
    const reviews = readReviews().filter(r => r.productId === product.id);
    return reviews.length
        ? Number((reviews.reduce((sum, r) => sum + r.stars, 0) / reviews.length).toFixed(1))
        : product.rating;
}
export default function Reviews({ product }) {
    const { user } = useAuth();
    const { state } = useLocation();
    const backTo = "/account/orders";
    const { orders } = useStore();
    const eligible = !!user && orders.some(o => o.userId === user.id && o.status === 'Delivered' && o.items.some(i => i.id === product.id));
    const [all, setAll] = useState(readReviews);
    useEffect(() => setAll(readReviews()), [orders]);
    const reviews = all.filter(r => r.productId === product.id);
    const mine = reviews.find(r => r.userId === user?.id);
    const [editing, setEditing] = useState(false);
    const [stars, setStars] = useState(mine?.stars || 0);
    const [comment, setComment] = useState(mine?.comment || '');
    function submit(event) {
        event.preventDefault();
        if (!eligible || (mine && !editing) || !stars || !comment.trim())
            return;
        const next = readReviews().filter(r => !(r.productId === product.id && r.userId === user.id));
        next.push({ productId: product.id, userId: user.id, name: user.name, stars, comment: comment.trim(), date: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify(next));
        setAll(next);
        setEditing(false);
        toast.success('Review saved');
    }
    return (<section id="reviews" className="panel toy-reviews">
            <div className="review-heading">
                <h2>Customer ratings &amp; reviews</h2>
                {user && <Link className="review-back" to={backTo}>← Back to {backTo.endsWith("tracking") ? "Track order" : "My Orders"}
        </Link>}
            </div>
            <p>★ {ratingFor(product)} / 5 · {reviews.length} customer reviews {reviews.length === 0 && '(catalogue rating)'}
    </p>
            {eligible ? (mine && !editing ? <div className="review-saved">
        <span>✓ Reviewed</span>
        <button type="button" className="review-compact" onClick={() => { setStars(mine.stars); setComment(mine.comment); setEditing(true); }}>Edit review</button>
        </div> : <form onSubmit={submit}>
                    <h3>
        {mine ? 'Edit your review' : 'Share your experience'}
        </h3>
                    <div className="review-stars" role="group" aria-label="Choose rating">
                        {[1, 2, 3, 4, 5].map(n => (<button key={n} type="button" aria-label={`${n} stars`} aria-pressed={stars === n} onClick={() => setStars(n)}>
            {n <= stars ? '★' : '☆'}
            </button>))}
                    </div>
                    <textarea required maxLength={1000} value={comment} onChange={e => setComment(e.target.value)} placeholder="What did you think of this toy?"/>
                    <button className="primary review-compact" disabled={!stars || !comment.trim()}>Save review</button>
                    {mine && <button type="button" className="review-compact" onClick={() => setEditing(false)}>Cancel</button>}
                </form>) : user ? <p>Only customers who have received this toy can review it.</p> : <Link to="/login" state={{ from: `/product/${product.id}` }}>Sign in to write a review</Link>}
            {reviews.map(r => (<article className="review-entry" key={r.userId}>
                    <strong>
        {r.name}
        </strong> <small>✓ Verified Purchase</small>
                    <p>
        {'★'.repeat(r.stars)}
        {'☆'.repeat(5 - r.stars)}
        </p>
                    <p>
        {r.comment}
        </p>
                </article>))}
        </section>);
}
