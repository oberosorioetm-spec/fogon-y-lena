# Fogón y Leña — menú digital

Aplicación móvil para abrir desde el QR de cada mesa, pedir el nombre del comensal, explorar la carta y enviar pedidos a un panel de cocina.

## Arranque local

```bash
npm install
npm run dev
```

Prueba el QR de ejemplo con una dirección como `http://localhost:5173/?mesa=4`. El número aparece automáticamente desde `mesa`; el cliente solo escribe su nombre. Sin un parámetro de mesa válido, se muestra una indicación para escanear el QR de nuevo. El panel del restaurante está en `/?admin=1`.

## Pedidos en vivo

Sin credenciales, la aplicación funciona en modo demo y guarda pedidos en el navegador actual. Sirve para recorrer el flujo, pero esos pedidos no se comparten con otros teléfonos.

Para recibir pedidos en vivo entre celulares y cocina:

1. Crea un proyecto en Supabase.
2. Ejecuta `supabase/schema.sql` en el SQL Editor.
3. Crea un usuario para cocina en Supabase Auth. En el SQL Editor, asígnale el rol de personal sustituyendo el correo:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"staff"}'::jsonb
   where email = 'equipo@turestaurante.com';
   ```
4. Copia `.env.example` a `.env` y rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los valores del proyecto. La clave `anon` es pública; nunca pongas una `service_role` en el navegador.
5. Para GitHub Pages, agrega esos mismos nombres en Settings → Secrets and variables → Actions del repositorio. Al volver a desplegar, el personal entra a `/?admin=1` con el correo y la contraseña de Supabase Auth.

La tabla usa RLS: los visitantes pueden insertar un pedido, pero el panel requiere una sesión cuyo `app_metadata.role` sea `staff` para leer o actualizar pedidos. Sin Supabase configurado, el panel queda bloqueado.

La base de datos vuelve a calcular los nombres y precios de cada pedido contra `menu_items`. Cuando actualices la carta, actualiza tanto `src/data/menu.js` como `menu_items` en Supabase.

## QR por mesa

Cada QR debe apuntar a la URL pública del menú con el número de mesa, por ejemplo `https://TU-DOMINIO/?mesa=4`. Cambia el número en cada etiqueta. La dirección definitiva se genera después de desplegar la aplicación.

## Publicar en GitHub Pages

El repositorio incluye un flujo de GitHub Actions que compila y publica el sitio al subir cambios a `main`. La URL del proyecto tendrá la forma `https://TU-USUARIO.github.io/fogon-y-lena/?mesa=4`. El panel se abre en `https://TU-USUARIO.github.io/fogon-y-lena/?admin=1`.

Para activar el primer despliegue, crea el repositorio público `fogon-y-lena`, súbele la rama `main` y, en Settings → Pages, selecciona GitHub Actions como fuente. El enlace aparecerá al finalizar el flujo de Actions.

## Contenido pendiente

La carta se transcribió de las tres imágenes del menú de Fogones & Leña compartidas el 12 de diciembre de 2026. Las descripciones se redactaron brevemente a partir de los nombres; las fotos son ilustrativas. Jugos, licores y platos especiales sin precio visible muestran “Consultar” y no se pueden agregar al pedido hasta confirmar sus importes. Revisa la transcripción contra el menú original antes de publicarla.
