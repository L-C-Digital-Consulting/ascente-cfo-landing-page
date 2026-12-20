// Escribe un HTML propio por ruta tras `vite build`, para que buscadores y
// asistentes de IA (que no ejecutan JavaScript) lean título, descripción,
// datos estructurados y el texto principal de cada página.
//
// Lee client/src/seo/paginas.json (la misma fuente que usa React) y la
// plantilla dist/public/index.html. El contenido estático va dentro de
// <div id="root">: React lo sustituye al cargar, así que el visitante ve la
// página de siempre.
//
// Uso: node scripts/prerender-seo.mjs   (después de vite build)

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const salida = join(raiz, "dist", "public");
const SEO = JSON.parse(readFileSync(join(raiz, "client/src/seo/paginas.json"), "utf8"));
const { articulos: ARTICULOS } = JSON.parse(readFileSync(join(raiz, "client/src/seo/articulos.json"), "utf8"));
const plantilla = readFileSync(join(salida, "index.html"), "utf8");
const BASE = SEO.empresa.url.replace(/\/$/, "");

const esc = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = (ruta) => (ruta === "/" ? `${BASE}/` : `${BASE}${ruta}`);
const jsonld = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

function sustituir(html, patron, nuevo, nombre) {
  if (!patron.test(html)) throw new Error(`No encuentro ${nombre} en index.html`);
  return html.replace(patron, nuevo);
}

const e = SEO.empresa;
const organizacion = {
  "@type": "ProfessionalService",
  "@id": `${BASE}/#empresa`,
  name: e.nombre,
  legalName: e.razon_social,
  taxID: e.nif,
  url: e.url,
  logo: e.logo,
  image: e.logo,
  email: e.email,
  description: e.descripcion,
  address: {
    "@type": "PostalAddress",
    streetAddress: e.direccion.calle,
    postalCode: e.direccion.cp,
    addressLocality: e.direccion.ciudad,
    addressCountry: e.direccion.pais,
  },
  areaServed: { "@type": "Country", name: "España" },
  founder: { "@type": "Person", name: e.director, jobTitle: "Director Financiero" },
  sameAs: [e.linkedin],
};

function datosEstructurados(pagina) {
  const grafo = [organizacion];
  if (pagina.ruta === "/diagnostico-financiero-pyme") {
    const d = SEO.diagnostico;
    grafo.push({
      "@type": "Service",
      "@id": `${url(pagina.ruta)}#servicio`,
      name: d.nombre,
      serviceType: "Diagnóstico financiero para pymes",
      description: pagina.description,
      provider: { "@id": `${BASE}/#empresa` },
      areaServed: { "@type": "Country", name: "España" },
      audience: { "@type": "BusinessAudience", name: d.para_quien },
      offers: {
        "@type": "Offer",
        url: url(pagina.ruta),
        price: d.precio_base.toFixed(2),
        priceCurrency: "EUR",
        priceSpecification: {
          "@type": "PriceSpecification",
          price: d.precio_base.toFixed(2),
          priceCurrency: "EUR",
          valueAddedTaxIncluded: false,
        },
        availability: "https://schema.org/InStock",
      },
    });
    grafo.push({
      "@type": "FAQPage",
      "@id": `${url(pagina.ruta)}#faq`,
      mainEntity: d.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }
  if (pagina.articulo) {
    grafo.push({
      "@type": "Article",
      "@id": `${url(pagina.ruta)}#articulo`,
      headline: pagina.h1,
      description: pagina.description,
      datePublished: pagina.fecha,
      dateModified: pagina.fecha,
      inLanguage: "es-ES",
      mainEntityOfPage: url(pagina.ruta),
      author: { "@type": "Person", name: e.director, jobTitle: "Director Financiero", worksFor: { "@id": `${BASE}/#empresa` } },
      publisher: { "@id": `${BASE}/#empresa` },
      about: { "@id": `${BASE}/diagnostico-financiero-pyme#servicio` },
    });
  }
  return jsonld({ "@context": "https://schema.org", "@graph": grafo });
}

function cuerpoArticulo(a) {
  let h = `<p><strong>${esc(a.resumen)}</strong></p><p>${esc(e.director)}, Director Financiero · ${esc(e.nombre)}</p>`;
  for (const s of a.secciones) {
    h += `<h2>${esc(s.h2)}</h2>`;
    for (const p of s.p ?? []) h += `<p>${esc(p)}</p>`;
    if (s.lista) h += `<ul>${s.lista.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
    if (s.tabla)
      h += `<table><thead><tr>${s.tabla.cabecera.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${s.tabla.filas
        .map((f) => `<tr>${f.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table>`;
  }
  h += `<p><a href="/diagnostico-financiero-pyme">Diagnóstico de Claridad Financiera®: 297 € + IVA</a></p>`;
  return h;
}

function contenidoEstatico(pagina) {
  const enlaces = [...SEO.paginas, ...ARTICULOS]
    .map((p) => `<li><a href="${p.ruta}">${esc(p.h1)}</a></li>`)
    .join("");
  let cuerpo = `<h1>${esc(pagina.h1)}</h1><p>${esc(pagina.description)}</p>`;
  if (pagina.ruta === "/diagnostico-financiero-pyme") {
    const d = SEO.diagnostico;
    cuerpo += `<p>${esc(d.intro)}</p><p>${esc(d.credencial)}</p>`;
    cuerpo += `<h2>Para quién es</h2><p>${esc(d.para_quien)}</p>`;
    cuerpo += `<h2>Qué incluye</h2><ul>${d.incluye.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
    cuerpo += `<h2>Precio</h2><p>${d.precio_base} € + IVA (${String(d.precio_iva_incluido).replace(".", ",")} € IVA incluido).</p>`;
    cuerpo += `<h2>Preguntas frecuentes</h2>${d.faq
      .map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`)
      .join("")}`;
  }
  if (pagina.articulo) cuerpo = `<h1>${esc(pagina.h1)}</h1>${cuerpoArticulo(pagina)}`;
  return `<main>${cuerpo}<nav aria-label="Páginas"><ul>${enlaces}</ul></nav><p>${esc(e.razon_social)} · NIF ${esc(e.nif)} · ${esc(e.direccion.ciudad)}, España</p></main>`;
}

function htmlDePagina(pagina) {
  const u = url(pagina.ruta);
  let h = plantilla;
  h = sustituir(h, /<title>[\s\S]*?<\/title>/, `<title>${esc(pagina.title)}</title>`, "<title>");
  h = sustituir(h, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(pagina.description)}" />`, "meta description");
  h = sustituir(h, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${u}" />`, "canonical");
  h = sustituir(h, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(pagina.title)}" />`, "og:title");
  h = sustituir(h, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(pagina.description)}" />`, "og:description");
  h = sustituir(h, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${u}" />`, "og:url");
  h = sustituir(h, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(pagina.title)}" />`, "twitter:title");
  h = sustituir(h, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(pagina.description)}" />`, "twitter:description");
  h = sustituir(h, /<\/head>/, `    ${datosEstructurados(pagina)}\n  </head>`, "</head>");
  h = sustituir(h, /<div id="root"><\/div>/, `<div id="root">${contenidoEstatico(pagina)}</div>`, '<div id="root">');
  return h;
}

const todas = [...SEO.paginas, ...ARTICULOS.map((a) => ({ ...a, articulo: true }))];
for (const pagina of todas) {
  // Netlify sirve /ruta desde ruta.html sin redirigir a /ruta/ (el canonical va sin barra final).
  const destino = pagina.ruta === "/" ? join(salida, "index.html") : join(salida, `${pagina.ruta.slice(1)}.html`);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, htmlDePagina(pagina));
  console.log(`prerender-seo: ${pagina.ruta} -> ${destino.replace(raiz, ".")}`);
}
