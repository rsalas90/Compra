# La compra

Lista de la compra compartida por **hogares**, con Firebase (Firestore + inicio de sesión con Google) y alojada gratis en **GitHub Pages**.

- Pestaña **Añadir**: buscador, "lo que sueles comprar" y la lista actual en versión compacta.
- Pestaña **Comprar**: lista agrupada por tienda para ir tachando; "Terminar compra" vacía la lista (con deshacer).
- Cada producto recuerda dónde se compra (Mercadona, Lidl…) o ninguna tienda; al añadirlo te pregunta la tienda. Las tiendas se editan desde el botón del hogar (arriba a la derecha) → **Editar tiendas**: añadir, renombrar, ordenar o borrar.
- Iconos por tipo (fruta, verdura, carne, lácteos…) asignados solos por el nombre, y opción de agrupar la lista por tienda o por tipo.
- Cada hogar tiene su lista. Te unes con un código (ej. `CASA-4821`) una sola vez; tu cuenta lo recuerda en cualquier móvil.
- Funciona sin cobertura y se sincroniza al volver la conexión.
- Solo pueden entrar los correos autorizados.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La interfaz |
| `app.js` | La lógica y la conexión con Firebase |
| `firebase-config.js` | **Tu** configuración de Firebase y los correos permitidos |
| `firestore.rules` | Reglas de seguridad (quién puede leer y escribir) |
| `manifest.webmanifest`, `icon.svg` | Para instalarla en el móvil como una app |

## Puesta en marcha (unos 15 minutos)

### 1. Firebase

1. Entra en <https://console.firebase.google.com> → **Agregar proyecto** (puedes desactivar Analytics).
2. En la página del proyecto, pulsa el icono **Web `</>`** para registrar una app web. Copia el objeto `firebaseConfig` que te muestra y pégalo en `firebase-config.js`.
3. **Authentication** → Comenzar → **Método de acceso** → activa **Google**.
4. **Firestore Database** → Crear base de datos → ubicación `europe-west` (o `eur3`) → **modo producción**.
5. En Firestore → pestaña **Reglas**: pega el contenido de `firestore.rules`, cambia `tu_correo@gmail.com` por tu correo (en minúsculas) y pulsa **Publicar**.
6. En `firebase-config.js`, cambia también `TU_CORREO@gmail.com` por tu correo.

### 2. GitHub

1. Crea un repositorio nuevo, por ejemplo `lista-compra` (puede ser público: no hay nada secreto en estos archivos).
2. Sube todos los archivos de esta carpeta (botón **Add file → Upload files**).
3. **Settings → Pages** → Source: **Deploy from a branch** → rama `main`, carpeta `/ (root)` → Save.
4. En un minuto estará en `https://TU-USUARIO.github.io/lista-compra/`.

### 3. Autorizar el dominio

En Firebase → **Authentication → Settings → Dominios autorizados** → añade `TU-USUARIO.github.io`.

### 4. Usarla

1. Abre la dirección, entra con Google y crea tu hogar (ej. "Casa"). Te dará un código.
2. Pasa ese código a quien vaya a compartir tu lista. Quien quiera la suya propia, crea otro hogar.
3. En el móvil: Safari → Compartir → **Añadir a pantalla de inicio** (o en Chrome: menú → **Instalar app**).

## Añadir o quitar personas

Edita la lista de correos en **los dos sitios** (`firebase-config.js` y las reglas de Firestore) y vuelve a publicar las reglas.

## Cómo se guardan los datos

```
usuarios/{uid}              → { hogar }                 hogar elegido por cada persona
codigos/{CODIGO}            → { hogar }                 para unirse con un código
hogares/{id}                → { name, code, members[], stores[] }
hogares/{id}/productos/{p}  → { n: nombre, s: tienda, k: tipo, c: veces comprado }
hogares/{id}/lista/{p}      → { q: cantidad, d: comprado, t: nota, ts }
```

Firestore gratuito (plan Spark) va de sobra para el uso de una familia.
