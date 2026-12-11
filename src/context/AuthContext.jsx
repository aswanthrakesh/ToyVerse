import { createContext, useContext, useState } from 'react';
const Auth = createContext(null);
const read = (store, key, fallback) => {
    try {
        return JSON.parse(store.getItem(key)) ?? fallback;
    }
    catch {
        return fallback;
    }
};
const key = 'toy-demo-users', session = 'toy-demo-session';
const admin = { id: 'toy-admin-account', name: 'ToyVerse Admin', email: 'admin@toyverse.com', mobile: '', role: 'ADMIN' };
const normalize = email => email.trim().toLowerCase();
async function digest(password, salt) { const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + password)); return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join(''); }
export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => { const id = read(sessionStorage, session, null) || read(localStorage, session, null); const u = id === admin.id ? admin : read(localStorage, key, []).find(x => x.id === id); return u ? publicUser(u) : null; });
    function publicUser({ hash, salt, ...u }) { return u; }
    function start(u, remember) { localStorage.removeItem(session); sessionStorage.removeItem(session); (remember ? localStorage : sessionStorage).setItem(session, JSON.stringify(u.id)); setUser(publicUser(u)); }
    async function register({ name, email, mobile, password }) {
        email = normalize(email);
        const salt = crypto.randomUUID(), hash = await digest(password, salt);
        const users = read(localStorage, key, []);
        if (email === admin.email || users.some(u => u.email === email))
            throw Error('An account already exists for this email.');
        const u = { id: crypto.randomUUID(), name: name.trim(), email, mobile, salt, hash, role: 'CUSTOMER' };
        localStorage.setItem(key, JSON.stringify([...users, u]));
        start(u, false);
    }
    async function login(email, password, remember) {
        if (normalize(email) === admin.email) {
            if (password !== 'ToyVerseAdmin123')
                throw Error('Incorrect email or password.');
            start(admin, remember);
            return admin;
        }
        const u = read(localStorage, key, []).find(x => x.email === normalize(email));
        if (!u || await digest(password, u.salt) !== u.hash)
            throw Error('Incorrect email or password.');
        start(u, remember);
        return publicUser(u);
    }
    function logout() { localStorage.removeItem(session); sessionStorage.removeItem(session); setUser(null); }
    async function reset(email, password) {
        const users = read(localStorage, key, []), u = users.find(x => x.email === normalize(email));
        if (!u)
            throw Error('No account found.');
        const salt = crypto.randomUUID(), hash = await digest(password, salt);
        localStorage.setItem(key, JSON.stringify(users.map(x => x.id === u.id ? { ...x, salt, hash } : x)));
        logout();
    }
    async function changePassword(current, password) {
        const users = read(localStorage, key, []), u = users.find(x => x.id === user?.id);
        if (!u || await digest(current, u.salt) !== u.hash)
            throw Error('Incorrect current password.');
        const salt = crypto.randomUUID(), hash = await digest(password, salt);
        localStorage.setItem(key, JSON.stringify(users.map(x => x.id === u.id ? { ...x, salt, hash } : x)));
    }
    function update(name, mobile) { const next = { ...user, name: name.trim(), mobile }; localStorage.setItem(key, JSON.stringify(read(localStorage, key, []).map(x => x.id === user.id ? { ...x, name: next.name, mobile } : x))); setUser(next); }
    return <Auth.Provider value={{ user, register, login, logout, reset, update, changePassword }}>
    {children}
    </Auth.Provider>;
}
export const useAuth = () => useContext(Auth);
