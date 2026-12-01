# Magic Sound Music

Sitio web del sello discográfico Magic Sound Music (Cali, Colombia). HTML, CSS y JavaScript, sin instalación ni compilación.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Textos y secciones |
| `css/styles.css` | Colores, tipografías y diseño |
| `js/main.js` | Cotizador, agenda, festivos y flecha de inicio |
| `assets/` | Logos y fuentes |

## Publicar con GitHub Pages

1. Descomprime el ZIP.
2. En el repositorio: **Add file → Upload files**. Arrastra **el contenido** de la carpeta (no la carpeta ni el ZIP). `index.html` debe quedar en la raíz.
3. Confirma con **Commit changes** en la rama `main`.
4. **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main`, carpeta `/ (root)`, **Save**.
5. Espera unos minutos. La dirección aparece en esa misma pantalla.
6. Activa **Enforce HTTPS** si no está activado.

Los archivos ocultos `.nojekyll` y `.gitignore` pueden no verse en tu computador. El sitio funciona aunque no se suban.

## Después de publicar

En `index.html`, cambia `content="assets/img/compartir.jpg"` por la dirección completa, por ejemplo `https://TU-DOMINIO/assets/img/compartir.jpg`, para que se vea la imagen al compartir el enlace.

## Agregar un proyecto

En `index.html`, copia un bloque `<article class="release">` completo y cambia título, artista, datos, portada y los dos enlaces. Usa un `id` nuevo en el reproductor (`player-3`) y el mismo valor en `aria-controls`. El enlace del reproductor lleva `/embed/` antes de `album` o `track`. Las portadas se cargan desde `i.scdn.co`.

## Cambios frecuentes (en `js/main.js`)

- **Horario entre semana:** lista `SEMANA`.
- **Horario del sábado:** bloque `SABADO` (en minutos: 720 = 12:00, 900 = 15:00). Actualiza también el texto de horarios en `index.html`.
- **Festivos:** función `holidays`. Se calculan solos; revísalos si cambia la ley.
- **WhatsApp:** busca `573192049647` en `js/main.js` e `index.html`.

## Importante

- La agenda **no bloquea horas ya reservadas**. Cada sesión se confirma por WhatsApp.
- Todo lo que esté en estos archivos lo puede ver cualquier visitante. No guardes contraseñas, llaves ni datos de clientes.
