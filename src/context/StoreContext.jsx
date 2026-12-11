import { quote } from '../data/checkout';
import { useAuth } from './AuthContext';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { products } from '../data/products';
const Context = createContext();
const initialStock = new Map(products.map(p => [p.id, p.stock]));
const photoPaths = new Map(products.map(p => [p.id, p.images]));
function migratePhotos(p) {
    const paths = photoPaths.get(p.id);
    if (!paths || !p.images?.length || !p.images.every(src => typeof src === "string" && /^\/images\/products\/.*\.svg$/i.test(src)))
        return p;
    return { ...p, images: [...paths] };
}
function useSaved(key, initial, migrate = value => value) {
    const [v, set] = useState(() => {
        try {
            return migrate(JSON.parse(localStorage.getItem(key)) ?? initial);
        }
        catch {
            return initial;
        }
    });
    useEffect(() => { localStorage.setItem(key, JSON.stringify(v)); }, [key, v]);
    return [v, set];
}
export function StoreProvider({ children }) {
    const { user } = useAuth();
    const [cart, setCart] = useSaved('toy-cart', {}), [wish, setWish] = useSaved('toy-wish', []), [orders, setOrders] = useSaved('toy-orders', [], list => list.map(o => ({ ...o, status: o.status === "Confirmed" ? "Placed" : o.status, items: o.items.map(migratePhotos) })));
    const [catalog, setCatalog] = useSaved('toy-admin-catalog', products.map(p => ({ ...p })), list => list.map(migratePhotos));
    const inventory = catalog.map(p => ({ ...p, stock: Math.max(0, p.stock - orders.filter(o => o.status !== 'Cancelled').reduce((n, o) => n + o.items.filter(i => i.id === p.id).reduce((a, i) => a + i.qty, 0), 0)) }));
    products.splice(0, products.length, ...inventory.filter(p => p.active !== false));
    const saveProduct = p => {
        setCatalog(old => old.some(x => x.id === p.id) ? old.map(x => x.id === p.id ? p : x) : [...old, p]);
        if (p.active === false)
            setCart(old => { const next = { ...old }; delete next[p.id]; return next; });
    };
    const renameCategory = (oldName, newName) => setCatalog(old => old.map(p => p.category === oldName ? { ...p, category: newName } : p));
    const deleteProduct = id => { setCatalog(old => old.filter(p => p.id !== id)); setCart(old => { const next = { ...old }; delete next[id]; return next; }); };
    const updateStatus = (id, status) => setOrders(old => old.map(o => {
        const stages = ['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
        const current = o.status || 'Placed';
        if (o.id !== id || ['Cancelled', 'Delivered'].includes(current))
            return o;
        if (status !== 'Cancelled' && stages.indexOf(status) !== stages.indexOf(current) + 1)
            return o;
        return { ...o, status, demoFulfilment: false };
    }));
    const [compare, setCompare] = useSaved('toy-compare', []);
    const compareStart = id => setCompare(old => [id, ...old.filter(x => x !== id)].slice(0, 4));
    const compareToggle = id => setCompare(old => old.includes(id) ? old.filter(x => x !== id) : old.length < 4 ? [...old, id] : old);
    const add = (id, delta = 1) => setCart(old => {
        const next = { ...old };
        const stock = products.find(p => p.id === id)?.stock || 0;
        const current = old[id] || 0;
        if (delta > 0 && current >= stock)
            return old;
        const q = delta < 0 ? current + delta : Math.min(stock, current + delta);
        if (q <= 0)
            delete next[id];
        else
            next[id] = q;
        return next;
    });
    const remove = id => setCart(old => { const next = { ...old }; delete next[id]; return next; });
    const toggle = id => setWish(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
    const items = products.filter(p => cart[p.id]).map(p => ({ ...p, qty: cart[p.id] }));
    const subtotal = items.reduce((s, p) => s + p.price * p.qty, 0);
    const cancel = id => setOrders(old => old.map(o => o.id === id && o.userId === user?.id && (!o.status || o.status === 'Placed') ? { ...o, status: 'Cancelled' } : o));
    const place = (address, options = {}) => {
        if (!items.length || !user || user.role === "ADMIN" || items.some(p => p.qty > p.stock))
            return;
        const id = Date.now();
        setOrders(old => [{ id, userId: user.id, items, address, status: 'Placed', demoFulfilment: false, ...options, ...quote(subtotal, options.delivery, options.coupon) }, ...old]);
        setCart({});
        return id;
    };
    return <Context.Provider value={{ cart, wish, orders, add, remove, toggle, items, subtotal, place, cancel, compare, compareToggle, compareStart, catalog, inventory, saveProduct, deleteProduct, updateStatus, renameCategory }}>
    {children}
    </Context.Provider>;
}
export const useStore = () => useContext(Context);
