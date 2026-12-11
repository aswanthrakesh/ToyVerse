import React from 'react';
import { useStore } from '../context/StoreContext';
import { products } from '../data/products';
import ProductCard from '../components/ProductCard';
export default function Wishlist() {
    const { wish } = useStore();
    return <main className="wrap">
    <h1>Your wishlist</h1>
    {!wish.length && <p>No favourites yet.</p>}
    <div className="products">
        {products.filter(p => wish.includes(p.id)).map(p => <ProductCard key={p.id} p={p}/>)}
    </div>
    </main>;
}
