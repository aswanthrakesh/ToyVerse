import { Link } from 'react-router-dom';
export default function Footer() {
    return <footer>
    <div className="wrap footer-grid">
        <div>
            <h2>ToyVerse.</h2>
            <p>A world of fun and imagination.</p>
        </div>
        <div>
            <h3>Explore</h3>
            <Link to="/shop">Shop toys</Link>
            <Link to="/shop?offers=1">Offers</Link>
        </div>
        <div>
            <h3>Your account</h3>
            <Link to="/orders">My orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Cart</Link>
        </div>
    </div>
    <p className="copyright">© ToyVerse · The wonder of play</p>
    </footer>;
}
