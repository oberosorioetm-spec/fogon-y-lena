# Dirección visual provisional — Fogón y Leña

## Idea
Menú digital minimalista inspirado en las referencias compartidas: superficie carbón, tarjetas oscuras con fotografía, categorías compactas y acento naranja. Conserva la paleta del restaurante Fogones & Leña. El QR identifica la mesa desde `?mesa=N`; la bienvenida solicita solo el nombre.

## Estado de marca
Paleta, tipografías y logotipo tipográfico son una propuesta temporal, no identidad oficial. No se ha recibido todavía el logo, color oficial ni la carta real. Los ocho platos, importes y fotografías son de muestra; validar antes de uso público.

## Fotografías
Al tocar un jugo o cerveza se abre una fotografía real de referencia en un diálogo. Fotos de bebidas desde Wikimedia Commons con autor y licencia enlazados en el diálogo. Las fotos de platos también son referencias remotas.

## Flujo
1. QR de mesa, por ejemplo `https://TU-DOMINIO/?mesa=4`.
2. Confirmación visible de la mesa y captura de nombre.
3. Selección de platos y envío a cocina con mesa, nombre, cantidades y total.
4. `/cocina` muestra pedidos; para actualización entre dispositivos se requiere proyecto Supabase y credenciales configuradas.
