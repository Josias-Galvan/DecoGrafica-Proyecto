# Tienda Deco Gráfica

Tienda online propia en **decografica.com.ar**. Hecha con Next.js y publicada en Vercel. Los pagos se cobran con **Mercado Pago (Checkout Pro)** y el catálogo se importa desde **Mercado Libre**.

## Qué incluye

- **Inicio:** cartel en V que el cliente prueba con el nombre de su negocio, categorías, productos destacados, trabajos a medida (se consultan por WhatsApp) y explicación de cómo comprar.
- **Productos:** buscador, filtro por categoría y orden por precio.
- **Ficha de producto:** galería de fotos, variantes (diseño, color o medida), cantidad y consulta por WhatsApp.
- **Carrito:** envío por zona, envío gratis desde un monto, retiro en el taller o envío a coordinar. Botón **Pagar con Mercado Pago**.
- **Seguridad del cobro:** los precios se recalculan siempre en el servidor, así que nadie puede cambiarlos desde el navegador.
- **Pedido:** cuando Mercado Pago avisa el resultado del pago (por webhook), el pedido pasa a *Pagado*, *Pendiente* o *Rechazado*.
- **/admin** (con contraseña):
  - conectar Mercado Libre e importar todo el catálogo, con fotos, variantes y descripciones;
  - ver los pedidos con los datos del cliente y un acceso directo a su WhatsApp.

## Puesta en marcha (una sola vez)

### 1. Subir el proyecto a Vercel
1. Creá una cuenta en GitHub y otra en Vercel (en Vercel podés entrar con la de GitHub).
2. Subí esta carpeta a un repositorio nuevo de GitHub.
3. En Vercel, entrá a **Add New → Project**, elegí ese repositorio y tocá **Deploy**.

### 2. Conectar el almacenamiento (Vercel → tu proyecto → Storage)
1. **Upstash Redis** (Marketplace, plan gratis) → *Connect to project*. Ahí se guardan los pedidos y el catálogo.
2. **Blob** → *Create* → *Connect to project*. Ahí se guardan las fotos de los productos.

### 3. Variables de entorno (Vercel → Settings → Environment Variables)
Usá `.env.example` como guía:

| Variable | Valor |
|---|---|
| `SITE_URL` | `https://decografica.com.ar` |
| `ADMIN_PASSWORD` | una contraseña larga para entrar a /admin |
| `MP_ACCESS_TOKEN` | el Access Token de tu aplicación de Mercado Pago |
| `MP_WEBHOOK_SECRET` | opcional: la clave secreta de Webhooks de Mercado Pago |
| `ML_CLIENT_ID` y `ML_CLIENT_SECRET` | de tu aplicación de Mercado Libre Developers |

Cuando termines de cargarlas, entrá a **Deployments → Redeploy**.

### 4. Dominio
1. En Vercel: **Settings → Domains → Add** y escribí `decografica.com.ar`. Sumá también `www.decografica.com.ar`.
2. En **NIC Argentina** (nic.ar): en tu dominio, **Delegar**, y cargá los servidores de nombre que te muestre Vercel (por lo general `ns1.vercel-dns.com` y `ns2.vercel-dns.com`).
3. La delegación puede tardar unas horas en aplicarse. Vercel activa el HTTPS automáticamente.

### 5. Mercado Pago
1. En [mercadopago.com.ar/developers](https://www.mercadopago.com.ar/developers), en **Tus integraciones**, creá una aplicación de tipo **Checkout Pro**.
2. En **Webhooks** cargá la URL `https://decografica.com.ar/api/webhooks/mercadopago` y marcá el evento **Pagos**.
3. Primero probá con las **credenciales de prueba** y los usuarios de prueba. Cuando funcione, cambiá `MP_ACCESS_TOKEN` por el de **producción** y hacé Redeploy.

### 6. Mercado Libre (importar el catálogo)
1. En [developers.mercadolibre.com.ar](https://developers.mercadolibre.com.ar) creá una aplicación.
2. En **URI de redirect** poné `https://decografica.com.ar/api/admin/ml/callback`.
3. En los permisos marcá **lectura** y **offline_access**.
4. Entrá a `https://decografica.com.ar/admin`, tocá **Conectar Mercado Libre** y después **Importar catálogo**.
5. Cuando termine, tocá **Publicar en la tienda**. Podés repetirlo cada vez que cambies precios o productos en Mercado Libre.

### 7. Google Search Console (para aparecer en Google)
1. Entrá a [search.google.com/search-console](https://search.google.com/search-console) y agregá una **propiedad de dominio** con `decografica.com.ar`.
2. Google te da un registro **TXT**. En Vercel, entrá a **Settings → Domains → decografica.com.ar → DNS Records**, agregalo y volvé a Search Console a **Verificar**.
3. En **Sitemaps**, cargá `sitemap.xml` (la dirección completa es `https://decografica.com.ar/sitemap.xml`).
4. El mapa del sitio se actualiza solo cada vez que publicás el catálogo. Cada producto tiene datos de precio y stock que Google puede mostrar en los resultados de búsqueda.

## Cambiar datos del negocio
Todo está en `lib/config.ts`: WhatsApp, Instagram, email, zonas y costos de envío, monto para el envío gratis, retiro y trabajos a medida.
**Los costos de envío que trae ahora son de ejemplo.**

## Probar en la computadora
```bash
npm install
cp .env.example .env.local   # completar
npm run dev                  # http://localhost:3000
```
