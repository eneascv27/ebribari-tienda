# Ebribari Womanshop · Tienda en línea

React (Vite) + Node/Express + **MySQL** (mysql2). Sin panel de administración: el catálogo se edita con SQL y archivos.

## 1. Requisitos
Node.js 18+ y MySQL 8 (local, XAMPP/MySQL Workbench o un servidor externo).

## 2. Instalación (Visual Studio / VS Code)
```bash
npm run install:all
cp .env.example .env        # en Windows: copy .env.example .env
```
Edita `.env` con tus credenciales de MySQL y tu WhatsApp.

## 3. Crear la base de datos
```bash
npm run db:init
```
(Alternativa: ejecuta `database/schema.sql` y luego `database/seed.sql` en MySQL Workbench.)

## 4. Ejecutar
```bash
npm run dev      # tienda en http://localhost:5173 · API en http://localhost:3000
```
Producción: `npm run build` y luego `npm start` (el servidor sirve la tienda y la API juntas).

## 5. Configuración
- **WhatsApp:** `BUSINESS_WHATSAPP=52` + 10 dígitos (ej. `524421234567`) en `.env`.
- **Instagram:** `INSTAGRAM_URL` en `.env` (@ebribari_womanshop está pendiente de confirmar).
- **Logotipo:** ya incluido como `client/public/logo.jpg` (original, sin alterar). Si lo reemplazas, conserva el nombre.

## 6. Editar el catálogo
Los 18 productos vienen del catálogo en PDF, pero **sin precio ni existencias** (el PDF no los trae): quedan en 0 y `provisional=1` ("Por confirmar"). Para ponerlos a la venta: `UPDATE productos SET precio=..., existencias=..., provisional=0 WHERE sku='PUL-001';`. Las fotos se registran con los nombres `IMG_xxxx.jpg`: solo copia los archivos a `client/public/img/productos/`.
```sql
-- Agregar producto (categorías: 1 Pulseras, 2 Collares, 3 Aretes, 4 Anillos, 5 Relojes, 6 Accesorios)
INSERT INTO productos (sku,categoria_id,nombre,descripcion,precio,existencias) VALUES ('PUL-001',1,'Nombre','Descripción',0.00,0);
-- Agregar fotos (copia primero el archivo a client/public/img/productos/)
INSERT INTO imagenes_productos (producto_id,url,tipo,orden) VALUES (7,'/img/productos/pul-001.jpg','principal',0);
-- tipo: 'principal' | 'detalle' | 'puesto'
UPDATE productos SET precio=0.00 WHERE sku='PUL-001';        -- cambiar precio
UPDATE productos SET existencias=10 WHERE sku='PUL-001';     -- actualizar existencias
UPDATE productos SET activo=0 WHERE sku='PUL-001';           -- ocultar producto
```
Productos sin foto muestran un espacio provisional. Las fotos de los PDF debes exportarlas sin editarlas y copiarlas a la carpeta indicada.

## 7. Ver pedidos y mensajes
```sql
SELECT * FROM pedidos ORDER BY creado_en DESC;
SELECT * FROM detalle_pedidos WHERE pedido_id = 1;
UPDATE pedidos SET estado='confirmado' WHERE folio='EB-XXXX';
SELECT * FROM mensajes_contacto ORDER BY creado_en DESC;
```
Los totales se calculan en el servidor con los precios de MySQL. Las existencias se validan pero se descuentan manualmente al confirmar.

## 8. GitHub
`.env` está en `.gitignore`: nunca subas contraseñas.
```bash
git init && git add . && git commit -m "Tienda Ebribari"
git remote add origin https://github.com/TU_USUARIO/ebribari-tienda.git && git push -u origin main
```

## 9. Publicar en internet
1. Crea un MySQL externo (Railway, Aiven, Clever Cloud, o el de tu hosting) y ejecuta `schema.sql` y `seed.sql` (o `npm run db:init` con sus credenciales).
2. En Render o Railway crea un *Web Service* desde tu repo de GitHub: Build `npm run install:all && npm run build`, Start `npm start`.
3. Agrega las variables de `.env.example` en el panel del servicio (si el MySQL exige SSL: `DB_SSL=true`).
4. Prueba un pedido y un mensaje de contacto y revisa que aparezcan en MySQL.

## Pendiente
Fotos y catálogo real, logotipo original, número de WhatsApp, confirmar Instagram y revisar el aviso de privacidad con los datos oficiales del negocio.
