import { useEffect, useMemo, useState } from 'react';
import './styles.css';

const money = n => !n ? 'Precio por confirmar' : new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);
const api = async (url, opt) => {
  const r = await fetch(url, opt);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Ocurrió un error, intenta de nuevo.');
  return d;
};
const post = (url, body) => api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const FRASES = ['Brilla a tu manera.', 'Tus accesorios son tu verdadera identidad.', 'Pequeños detalles, grandes personalidades.', 'Cualquier outfit está completo con los accesorios correctos.'];
const TIPO = { principal: 'Producto', detalle: 'Detalle', puesto: 'Puesto' };

const Star = ({ cls = '' }) => <svg className={'deco ' + cls} viewBox="0 0 100 100"><path d="M50 3l13 34 36 2-28 23 10 35-31-20-31 20 10-35L1 39l36-2z" /></svg>;
const Flower = ({ cls = '' }) => <svg className={'deco ' + cls} viewBox="0 0 100 100">{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="50" cy="27" rx="15" ry="24" transform={`rotate(${a} 50 50)`} />)}<circle cx="50" cy="50" r="11" fill="#F5E99D" /></svg>;
const Wave = () => <svg className="wave" viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 30 Q 50 0 100 30 T 200 30 T 300 30 T 400 30 T 500 30 T 600 30 T 700 30 T 800 30 T 900 30 T 1000 30 T 1100 30 T 1200 30 V60 H0Z" /></svg>;

function Logo() {
  const [ok, setOk] = useState(true);
  return <span className="brand">{ok && <img className="logo" src="/logo.jpg" alt="Ebribari" onError={() => setOk(false)} />}
    <span className="logo-text">ebribari<small>womanshop</small></span></span>;
}
function Photo({ p, i = 0 }) {
  const im = p.imagenes[i];
  const [bad, setBad] = useState(false);
  return im && !bad ? <img src={im.url} alt={p.nombre} loading="lazy" onError={() => setBad(true)} /> : <div className="ph"><Star /><span>Foto por agregar</span></div>;
}

export default function App() {
  const [cfg, setCfg] = useState({ whatsapp: '', instagram: '' });
  const [cats, setCats] = useState([]);
  const [prods, setProds] = useState([]);
  const [status, setStatus] = useState('cargando');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('todas');
  const [max, setMax] = useState(null);
  const [sel, setSel] = useState(null);
  const [img, setImg] = useState(0);
  const [open, setOpen] = useState(false);
  const [priv, setPriv] = useState(false);
  const [frase, setFrase] = useState(0);
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('eb_cart')) || []; } catch { return []; } });
  const [co, setCo] = useState({ nombre: '', telefono: '', correo: '', notas: '' });
  const [done, setDone] = useState(null);
  const [msg, setMsg] = useState('');
  const [ct, setCt] = useState({ nombre: '', correo: '', telefono: '', mensaje: '', acepta: false });
  const [ctMsg, setCtMsg] = useState('');

  useEffect(() => {
    Promise.all([api('/api/config'), api('/api/categorias'), api('/api/productos')])
      .then(([c, k, p]) => { setCfg(c); setCats(k); setProds(p); setMax(Math.max(...p.map(x => x.precio), 0)); setStatus('ok'); })
      .catch(() => setStatus('error'));
    const t = setInterval(() => setFrase(f => (f + 1) % FRASES.length), 3500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { try { localStorage.setItem('eb_cart', JSON.stringify(cart)); } catch {} }, [cart]);

  const topPrice = useMemo(() => Math.max(...prods.map(x => x.precio), 0), [prods]);
  const shown = prods.filter(p => (cat === 'todas' || p.categoria_slug === cat) && p.precio <= (max ?? Infinity)
    && (p.nombre + p.sku + p.descripcion).toLowerCase().includes(q.toLowerCase()));
  const lines = cart.map(c => ({ ...prods.find(p => p.id === c.id), cantidad: c.cantidad })).filter(l => l.id);
  const total = lines.reduce((s, l) => s + l.precio * l.cantidad, 0);
  const count = cart.reduce((s, c) => s + c.cantidad, 0);

  const add = p => { setCart(c => c.find(x => x.id === p.id) ? c.map(x => x.id === p.id ? { ...x, cantidad: Math.min(x.cantidad + 1, p.existencias) } : x) : [...c, { id: p.id, cantidad: 1 }]); setOpen(true); setSel(null); };
  const qty = (id, d) => setCart(c => c.map(x => x.id === id ? { ...x, cantidad: Math.max(1, x.cantidad + d) } : x));
  const del = id => setCart(c => c.filter(x => x.id !== id));

  const wa = folio => {
    if (!/^52\d{10}$/.test(cfg.whatsapp)) { setMsg('El número de WhatsApp del negocio aún no está configurado (BUSINESS_WHATSAPP).'); return null; }
    const t = `Hola Ebribari Womanshop 🌸 ${folio ? `Mi pedido ${folio}:` : 'Quiero hacer este pedido:'}\n\n` +
      lines.map(l => `• ${l.cantidad} x ${l.nombre} (${l.sku}) – ${money(l.precio)} c/u = ${money(l.precio * l.cantidad)}`).join('\n') + `\n\nTotal: ${money(total)}`;
    return `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
  };
  const sendWa = folio => { const u = wa(folio); if (u) window.open(u, '_blank'); };

  const order = async e => {
    e.preventDefault(); setMsg('');
    try {
      const r = await post('/api/pedidos', { ...co, items: cart });
      const url = wa(r.folio);
      setDone({ ...r, url }); setCart([]);
    } catch (x) { setMsg(x.message); }
  };
  const contact = async e => {
    e.preventDefault(); setCtMsg('');
    try { await post('/api/contacto', ct); setCtMsg('ok'); setCt({ nombre: '', correo: '', telefono: '', mensaje: '', acepta: false }); }
    catch (x) { setCtMsg(x.message); }
  };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (<>
    <header className="top">
      <Logo />
      <nav><a onClick={() => go('catalogo')}>Catálogo</a><a onClick={() => go('contacto')}>Contacto</a>
        <button className="cart-btn" onClick={() => setOpen(true)}>Carrito <b>{count}</b></button></nav>
    </header>

    <section className="hero">
      <Star cls="s1" /><Star cls="s2" /><Flower cls="f1" /><Flower cls="f2" />
      <div className="hero-in">
        <span className="tag">Joyería &amp; accesorios</span>
        <h1 key={frase}>{FRASES[frase]}</h1>
        <p>Pequeños detalles para completar tu outfit y presumir tu estilo.</p>
        <button className="btn" onClick={() => go('catalogo')}>Ver catálogo</button>
      </div>
      <div className="collage"><div className="c1" /><div className="c2" /><div className="c3" /></div>
      <Wave />
    </section>

    <section className="cats">
      {cats.map((c, i) => <button key={c.id} className={'cat k' + (i % 3)} onClick={() => { setCat(c.slug); go('catalogo'); }}>{c.nombre}</button>)}
    </section>

    <section id="catalogo" className="wrap">
      <h2>Nuestro catálogo</h2>
      <div className="filters">
        <input placeholder="Buscar por nombre o SKU…" value={q} onChange={e => setQ(e.target.value)} />
        <select value={cat} onChange={e => setCat(e.target.value)}><option value="todas">Todas las categorías</option>{cats.map(c => <option key={c.id} value={c.slug}>{c.nombre}</option>)}</select>
        <label>Precio máx: <b>{money(max ?? 0)}</b><input type="range" min="0" max={topPrice} value={max ?? 0} onChange={e => setMax(+e.target.value)} /></label>
      </div>
      {status === 'cargando' && <p className="note">Cargando…</p>}
      {status === 'error' && <p className="note err">No se pudo conectar con el servidor o con MySQL. Revisa tu archivo .env y que la base esté creada.</p>}
      {status === 'ok' && !shown.length && <p className="note">No encontramos productos con esos filtros.</p>}
      <div className="grid">
        {shown.map(p => <article key={p.id} className="card" onClick={() => { setSel(p); setImg(0); }}>
          <div className="pic"><Photo p={p} />{p.provisional ? <em className="badge">Por confirmar</em> : null}</div>
          <small>{p.categoria}</small><h3>{p.nombre}</h3>
          <div className="row"><b>{money(p.precio)}</b><span className={p.existencias > 0 ? 'ok' : 'no'}>{p.provisional ? 'Disponibilidad por confirmar' : p.existencias > 0 ? 'Disponible' : 'Agotado'}</span></div>
        </article>)}
      </div>
    </section>

    <section id="contacto" className="wrap contact">
      <Flower cls="f3" />
      <h2>Escríbenos</h2>
      <form onSubmit={contact}>
        <input required placeholder="Nombre" value={ct.nombre} onChange={e => setCt({ ...ct, nombre: e.target.value })} />
        <input required type="email" placeholder="Correo electrónico" value={ct.correo} onChange={e => setCt({ ...ct, correo: e.target.value })} />
        <input placeholder="Teléfono" value={ct.telefono} onChange={e => setCt({ ...ct, telefono: e.target.value })} />
        <textarea required rows="4" placeholder="Tu mensaje" value={ct.mensaje} onChange={e => setCt({ ...ct, mensaje: e.target.value })} />
        <label className="chk"><input type="checkbox" checked={ct.acepta} onChange={e => setCt({ ...ct, acepta: e.target.checked })} /> Acepto el <a onClick={() => setPriv(true)}>aviso de privacidad</a></label>
        <button className="btn">Enviar mensaje</button>
        {ctMsg === 'ok' ? <p className="note okmsg">¡Gracias! Tu mensaje se registró correctamente 💌</p> : ctMsg && <p className="note err">{ctMsg}</p>}
      </form>
    </section>

    <footer><Wave /><div><Logo /><p>{FRASES[0]}</p>
      <a href={cfg.instagram || 'https://www.instagram.com/ebribari_womanshop'} target="_blank" rel="noreferrer">Instagram @ebribari_womanshop</a>
      <a onClick={() => setPriv(true)}>Aviso de privacidad</a></div></footer>

    <button className="wa-float" aria-label="WhatsApp" onClick={() => sendWa()}>
      <span>💬</span>
    </button>

    {sel && <div className="overlay" onClick={() => setSel(null)}><div className="modal prod" onClick={e => e.stopPropagation()}>
      <button className="x" onClick={() => setSel(null)}>×</button>
      <div><div className="big"><Photo p={sel} i={img} /></div>
        <div className="thumbs">{sel.imagenes.map((m, i) => <button key={i} className={i === img ? 'on' : ''} onClick={() => setImg(i)}><img src={m.url} alt="" onError={e => e.currentTarget.style.visibility = 'hidden'} /><small>{TIPO[m.tipo]}</small></button>)}</div></div>
      <div className="info"><small>{sel.categoria} · SKU {sel.sku}</small><h2>{sel.nombre}</h2>
        <p>{sel.descripcion}</p><b className="price">{money(sel.precio)}</b>
        <span className={sel.existencias > 0 ? 'ok' : 'no'}>{sel.provisional ? 'Disponibilidad por confirmar' : sel.existencias > 0 ? `Disponible (${sel.existencias})` : 'Agotado'}</span>
        {sel.provisional ? <p className="note">Precio y existencias pendientes de confirmar por el negocio.</p> : null}
        <button className="btn" disabled={sel.existencias < 1} onClick={() => add(sel)}>Agregar al carrito</button></div>
    </div></div>}

    {priv && <div className="overlay" onClick={() => setPriv(false)}><div className="modal" onClick={e => e.stopPropagation()}>
      <button className="x" onClick={() => setPriv(false)}>×</button>
      <h2>Aviso de privacidad</h2>
      <p>Ebribari Womanshop recopila tu nombre, teléfono, correo y los datos de tus pedidos o mensajes únicamente para atender tus solicitudes, confirmar pedidos y contactarte.</p>
      <p>No vendemos ni compartimos tus datos con terceros. Puedes solicitar acceso, corrección o eliminación de tus datos escribiéndonos por el formulario de contacto o por Instagram.</p>
      <p className="note">Texto base: revísalo y ajústalo con los datos oficiales del negocio (responsable, domicilio y medios de contacto).</p>
    </div></div>}

    <aside className={'drawer' + (open ? ' open' : '')}>
      <div className="dh"><h2>Tu carrito</h2><button className="x" onClick={() => { setOpen(false); setDone(null); setMsg(''); }}>×</button></div>
      {done ? <div className="done"><Star cls="s1" /><h3>¡Pedido registrado!</h3><p>Folio <b>{done.folio}</b><br />Total {money(done.total)}<br />Estado: pendiente de confirmación por el negocio.</p>
        {done.url && <a className="btn wa" href={done.url} target="_blank" rel="noreferrer">Enviar también por WhatsApp</a>}
        {msg && <p className="note err">{msg}</p>}</div>
      : !lines.length ? <p className="note">Tu carrito está vacío.</p> : <>
        <ul>{lines.map(l => <li key={l.id}><div className="mini"><Photo p={l} /></div>
          <div><b>{l.nombre}</b><small>{money(l.precio)}</small>
            <div className="qty"><button onClick={() => qty(l.id, -1)}>−</button>{l.cantidad}<button onClick={() => qty(l.id, 1)} disabled={l.cantidad >= l.existencias}>+</button><a onClick={() => del(l.id)}>Quitar</a></div></div>
          <b>{money(l.precio * l.cantidad)}</b></li>)}</ul>
        <div className="total"><span>Total</span><b>{money(total)}</b></div>
        <form onSubmit={order}>
          <input required placeholder="Tu nombre" value={co.nombre} onChange={e => setCo({ ...co, nombre: e.target.value })} />
          <input required placeholder="Teléfono (10 dígitos)" value={co.telefono} onChange={e => setCo({ ...co, telefono: e.target.value })} />
          <input type="email" placeholder="Correo (opcional)" value={co.correo} onChange={e => setCo({ ...co, correo: e.target.value })} />
          <textarea rows="2" placeholder="Notas (opcional)" value={co.notas} onChange={e => setCo({ ...co, notas: e.target.value })} />
          <button className="btn">Registrar pedido</button>
          <button type="button" className="btn wa" onClick={() => sendWa()}>Enviar carrito por WhatsApp</button>
          {msg && <p className="note err">{msg}</p>}
          <small>Sin pago en línea: el negocio confirmará tu pedido.</small>
        </form></>}
    </aside>
  </>);
}
