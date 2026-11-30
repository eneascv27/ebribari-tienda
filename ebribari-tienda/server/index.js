import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import pool from './db.js';

const app = express();
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
app.use(cors());
app.use(express.json({ limit: '100kb' }));

const err = (msg, status = 400) => Object.assign(new Error(msg), { status });
const h = fn => (req, res) => fn(req, res).catch(e => {
  if (!e.status) console.error(e);
  res.status(e.status || 500).json({ error: e.status ? e.message : 'Error del servidor' });
});

app.get('/api/config', (_, res) => res.json({
  whatsapp: process.env.BUSINESS_WHATSAPP || '', instagram: process.env.INSTAGRAM_URL || ''
}));

app.get('/api/categorias', h(async (_, res) => {
  const [r] = await pool.query('SELECT id, nombre, slug FROM categorias ORDER BY id');
  res.json(r);
}));

app.get('/api/productos', h(async (_, res) => {
  const [prods] = await pool.query(`SELECT p.id, p.sku, p.nombre, p.descripcion, p.precio, p.existencias, p.provisional,
    c.nombre AS categoria, c.slug AS categoria_slug FROM productos p JOIN categorias c ON c.id = p.categoria_id
    WHERE p.activo = 1 ORDER BY p.id DESC`);
  const [imgs] = await pool.query('SELECT producto_id, url, tipo FROM imagenes_productos ORDER BY orden, id');
  res.json(prods.map(p => ({ ...p, imagenes: imgs.filter(i => i.producto_id === p.id) })));
}));

// El total SIEMPRE se calcula en el servidor con los precios guardados en MySQL.
app.post('/api/pedidos', h(async (req, res) => {
  const { nombre, telefono, correo, notas, items } = req.body || {};
  const tel = String(telefono || '').replace(/\D/g, '');
  if (!nombre?.trim() || tel.length !== 10) throw err('Escribe tu nombre y un teléfono de 10 dígitos.');
  if (!Array.isArray(items) || !items.length || items.length > 50) throw err('El carrito está vacío.');
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let total = 0; const lines = [];
    for (const it of items) {
      const q = Number(it.cantidad);
      if (!Number.isInteger(q) || q < 1 || q > 50) throw err('Cantidad inválida.');
      const [[p]] = await conn.query('SELECT id, nombre, precio, existencias FROM productos WHERE id = ? AND activo = 1', [it.id]);
      if (!p) throw err('Un producto ya no está disponible.');
      if (p.existencias < q) throw err(`No hay existencias suficientes de "${p.nombre}".`);
      const subtotal = Math.round(p.precio * q * 100) / 100;
      total += subtotal; lines.push([p.id, p.nombre, p.precio, q, subtotal]);
    }
    const folio = 'EB-' + Date.now().toString(36).toUpperCase();
    const [r] = await conn.query('INSERT INTO pedidos (folio, nombre, telefono, correo, notas, total) VALUES (?,?,?,?,?,?)',
      [folio, nombre.trim().slice(0, 120), tel, (correo || '').slice(0, 120) || null, (notas || '').slice(0, 1000) || null, total.toFixed(2)]);
    for (const l of lines)
      await conn.query('INSERT INTO detalle_pedidos (pedido_id, producto_id, nombre_producto, precio_unitario, cantidad, subtotal) VALUES (?,?,?,?,?,?)', [r.insertId, ...l]);
    await conn.commit();
    res.status(201).json({ folio, total: Number(total.toFixed(2)), estado: 'pendiente' });
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
}));

app.post('/api/contacto', h(async (req, res) => {
  const { nombre, correo, telefono, mensaje, acepta } = req.body || {};
  if (!nombre?.trim() || !/^\S+@\S+\.\S+$/.test(correo || '') || !mensaje?.trim()) throw err('Completa nombre, correo válido y mensaje.');
  if (acepta !== true) throw err('Debes aceptar el aviso de privacidad.');
  await pool.query('INSERT INTO mensajes_contacto (nombre, correo, telefono, mensaje, acepta_privacidad) VALUES (?,?,?,?,1)',
    [nombre.trim().slice(0, 120), correo.slice(0, 120), String(telefono || '').slice(0, 20) || null, mensaje.trim().slice(0, 2000)]);
  res.status(201).json({ ok: true });
}));

if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.listen(process.env.PORT || 3000, () => console.log('Ebribari lista en puerto', process.env.PORT || 3000));
