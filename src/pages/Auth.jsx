import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Gift } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';
export function RequireAuth({ children }) { const { user } = useAuth(), location = useLocation(); return user?.role === "ADMIN" ? <Navigate to="/admin" replace/> : user ? children : <Navigate to="/login" replace state={{ from: location.pathname + location.search }}/>; }
function Password({ label = 'Password', value, onChange, autoComplete = 'new-password' }) {
    const [show, setShow] = useState(false);
    return <label>
    {label}
    <span className="auth-password">
        <input required type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} autoComplete={autoComplete}/>
        <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
            {show ? <EyeOff size={19}/> : <Eye size={19}/>}
        </button>
    </span>
    </label>;
}
const strong = p => p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
export function AuthPage({ mode, embedded = false, onMode, initialEmail }) {
    const auth = useAuth(), nav = useNavigate(), location = useLocation();
    const [name, setName] = useState(''), [email, setEmail] = useState(initialEmail || location.state?.email || ''), [mobile, setMobile] = useState(''), [password, setPassword] = useState(''), [confirm, setConfirm] = useState(''), [remember, setRemember] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
    const reg = mode === 'register', login = mode === 'login', forgot = mode === 'forgot';
    const from = embedded ? "/checkout" : location.state?.from;
    const target = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/';
    if (auth.user && (login || reg))
        return <Navigate to={auth.user.role === "ADMIN" ? "/admin" : target === "/admin" ? "/" : target} replace/>;
    async function submit(e) {
        e.preventDefault();
        setError('');
        if (forgot) {
            if (embedded) {
                onMode('reset', email);
            }
            else
                nav('/reset-password', { state: { email, from } });
            return;
        }
        if (!login && (!strong(password) || password !== confirm)) {
            setError(!strong(password) ? 'Use 8+ characters with uppercase, lowercase, number and symbol.' : 'Passwords do not match.');
            return;
        }
        if (reg && name.trim().length < 2) {
            setError('Enter your full name.');
            return;
        }
        setBusy(true);
        try {
            if (login) {
                const signed = await auth.login(email, password, remember);
                if (signed.role === 'ADMIN') {
                    nav('/admin', { replace: true });
                    return;
                }
            }
            else if (reg)
                await auth.register({ name, email, mobile, password });
            else
                await auth.reset(email, password);
            toast.success(login ? 'Welcome back!' : reg ? 'Account created!' : 'Password reset successfully.');
            if (embedded) {
                if (!login && !reg)
                    onMode('login', email);
            }
            else
                nav(login || reg ? (target === '/admin' ? '/' : target) : '/login', { replace: true, state: { from } });
        }
        catch (e) {
            setError(e.message);
        }
        finally {
            setBusy(false);
        }
    }
    return <div className={embedded ? "checkout-auth" : "wrap auth-layout"}>
    {!embedded && <aside className="auth-aside">
        <Gift size={52}/>
        <h1>More play. More smiles.</h1>
        <p>Your next adventure starts at ToyVerse.</p>
        <Link to="/shop">Explore toys →</Link>
    </aside>}
    <section className="auth-panel">
        <h1>
            {login ? 'Welcome back' : reg ? 'Create your account' : forgot ? 'Forgot password?' : 'Reset password'}
        </h1>
        <p>
            {login ? 'Sign in to continue shopping.' : reg ? 'Join the ToyVerse family.' : 'Local password reset — no email or OTP is sent.'}
        </p>
        <form onSubmit={submit}>
            {reg && <label>Full name<input required value={name} onChange={e => setName(e.target.value)} autoComplete="name"/>
        </label>}
            <label>Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"/>
    </label>
            {reg && <label>Mobile number<input required type="tel" pattern="[0-9]{10}" value={mobile} onChange={e => setMobile(e.target.value)} autoComplete="tel"/>
        </label>}
            {!forgot && <Password value={password} onChange={setPassword} autoComplete={login ? 'current-password' : 'new-password'}/>}
            {!login && !forgot && <>
                <small>8+ characters, uppercase, lowercase, number and symbol.</small>
                <Password label="Confirm password" value={confirm} onChange={setConfirm}/>
            </>}
            {login && <div className="auth-options">
                <label>
        <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/> Remember me</label>
                {embedded ? <button type="button" onClick={() => onMode("forgot", email)}>Forgot password?</button> : <Link to="/forgot-password" state={{ from }}>Forgot password?</Link>}
            </div>}
            {error && <p role="alert" className="auth-error">
                {error}
            </p>}
            <button className="primary" disabled={busy}>
                {busy ? 'Please wait…' : login ? 'Sign in' : reg ? 'Create account' : forgot ? 'Continue to reset' : 'Reset password'}
            </button>
        </form>
        <p>
            {login ? <>New to ToyVerse? {embedded ? <button type="button" onClick={() => onMode("register", email)}>Create an account</button> : <Link to="/register" state={{ from }}>Create an account</Link>}
        </> : <> 
                {embedded ? <button type="button" onClick={() => onMode("login", email)}>Back to login</button> : <Link to="/login" state={{ from }}>Back to login</Link>}
            </>}
        </p>
        <small className="auth-note">Account data is stored in this browser. Do not use a real password or sensitive personal information.</small>
    </section>
    </div>;
}
export function Account() {
    const { user, update, logout } = useAuth(), nav = useNavigate();
    const [name, setName] = useState(user.name), [mobile, setMobile] = useState(user.mobile);
    return <main className="wrap">
    <section className="auth-panel account-panel">
        <h1>My account</h1>
        <p>Welcome, {user.name}!</p>
        <form onSubmit={e => {
            e.preventDefault();
            if (name.trim().length < 2)
                return toast.error('Enter your full name.');
            update(name, mobile);
            toast.success('Profile updated.');
        }}>
            <label>Full name<input required value={name} onChange={e => setName(e.target.value)}/>
    </label>
            <label>Email<input disabled value={user.email}/>
    </label>
            <label>Mobile number<input required pattern="[0-9]{10}" value={mobile} onChange={e => setMobile(e.target.value)}/>
    </label>
            <button className="primary">Save profile</button>
        </form>
        <div className="auth-options">
            <Link to="/orders">My orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            <button onClick={() => { logout(); nav('/'); toast.success('Signed out.'); }}>Sign out</button>
        </div>
    </section>
    </main>;
}
