# Portfolio — Marcos Martin

Sitio personal de Marcos Martin, desarrollador full stack. Un solo scroll con presentación, servicios, proyectos y contacto, en español e inglés.

![Hero](portfolioAnimado/docs/hero.png)

![Proyectos](portfolioAnimado/docs/proyectos.png)

![Contacto](portfolioAnimado/docs/contacto.png)

## Stack

- React 18 + Vite 4
- Framer Motion para las transiciones y el parallax
- SCSS con tokens de color y tipografía
- Supabase para el formulario de contacto
- Google Fonts: DM Sans (texto), Inter Tight (títulos), Caveat Brush (script) y Anton (títulos de proyectos)

## Estructura

```
portfolioAnimado/
├── docs/              # capturas del sitio (hero, proyectos, contacto)
├── public/            # imágenes y favicon
└── src/
    ├── components/    # preloader, cursor, navbar, laptopdive, parallax, services, about, contact, footer
    ├── context/       # provider de idioma ES/EN
    ├── content.js     # todos los textos en español e inglés
    ├── app.scss       # estilos globales y utilidades
    └── App.jsx
```

La sección principal del sitio es `components/laptopdive/`: una escena de scroll con un laptop que se abre y recorre los proyectos. Los componentes `hero/` y `portfolio/` siguen en el repo pero ya no se renderizan.

## Desarrollo

```bash
cd portfolioAnimado
npm install
npm run dev
```

Disponible en `http://localhost:5173`.

Para verificar cambios antes de subirlos:

```bash
cd portfolioAnimado
npm run lint
npm run build
```

## Build

```bash
cd portfolioAnimado
npm run build
npm run preview
```

## Variables de entorno

El formulario de contacto envía a Supabase. Copiá `portfolioAnimado/.env.example` a `portfolioAnimado/.env.local` y completá las claves si querés usar tu propia cuenta:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Sin variables definidas, el sitio usa la configuración pública por defecto del proyecto.

## Deploy

El sitio se publica en Vercel desde este repositorio con **Root Directory** `portfolioAnimado`, build `npm run build` y output `dist`. El dominio es [martinmarcos.net.ar](https://www.martinmarcos.net.ar/).

## Licencia

© Marcos Martin. Todos los derechos reservados.
