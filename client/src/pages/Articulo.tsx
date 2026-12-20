import { useEffect } from "react";
import { useRoute } from "wouter";
import { setPageSEO } from "@/lib/utils";
import DATOS from "@/seo/articulos.json";
import NotFound from "@/pages/NotFound";

type Seccion = {
  h2: string;
  p?: string[];
  lista?: string[];
  tabla?: { cabecera: string[]; filas: string[][] };
};
type ArticuloDatos = {
  ruta: string;
  title: string;
  description: string;
  h1: string;
  fecha: string;
  resumen: string;
  secciones: Seccion[];
};

export const ARTICULOS = DATOS.articulos as ArticuloDatos[];

const DORADO = "#C9A84C";

export default function Articulo() {
  const [, params] = useRoute("/guias/:slug");
  const articulo = ARTICULOS.find((a) => a.ruta === `/guias/${params?.slug}`);

  useEffect(() => {
    if (articulo) {
      setPageSEO({ title: articulo.title, description: articulo.description, canonical: `https://lccfo.es${articulo.ruta}` });
      window.scrollTo(0, 0);
    }
  }, [articulo]);

  if (!articulo) return <NotFound />;
  const otros = ARTICULOS.filter((a) => a.ruta !== articulo.ruta);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0A0A0A" }}>
      <header className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
        <a href="/">
          <img src="/logo-lc-negro.png" alt="L&C CFO®" className="h-12 w-auto object-contain mix-blend-screen" />
        </a>
        <a
          href="/diagnostico-financiero-pyme"
          className="text-sm font-bold px-4 py-2 rounded text-[#0A0A0A] hover:opacity-90"
          style={{ backgroundColor: DORADO }}
        >
          Ver el Diagnóstico
        </a>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-14">
        <p className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: DORADO }}>
          Guías de finanzas para pymes
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {articulo.h1}
        </h1>
        <p className="text-white/50 text-sm mb-8">
          Miguel Ángel López Sainz, Director Financiero · L&amp;C CFO®
        </p>
        <p className="text-lg text-white/85 leading-relaxed mb-12 border-l-2 pl-5" style={{ borderColor: DORADO }}>
          {articulo.resumen}
        </p>

        {articulo.secciones.map((s) => (
          <section key={s.h2} className="mb-10">
            <h2 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              {s.h2}
            </h2>
            {s.p?.map((t, i) => (
              <p key={i} className="text-white/75 leading-relaxed mb-4">
                {t}
              </p>
            ))}
            {s.lista && (
              <ul className="space-y-3 mb-4">
                {s.lista.map((t, i) => (
                  <li key={i} className="text-white/75 leading-relaxed pl-5 relative">
                    <span className="absolute left-0 top-2.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: DORADO }} />
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {s.tabla && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr>
                      {s.tabla.cabecera.map((c, i) => (
                        <th key={i} className="py-3 pr-4 font-semibold border-b border-white/20" style={{ color: DORADO }}>
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.tabla.filas.map((fila, i) => (
                      <tr key={i}>
                        {fila.map((c, j) => (
                          <td key={j} className={`py-3 pr-4 border-b border-white/10 ${j === 0 ? "text-white font-medium" : "text-white/70"}`}>
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        <div className="mt-14 p-8 rounded-lg border" style={{ borderColor: `${DORADO}66`, backgroundColor: "#111" }}>
          <h2 className="text-xl font-bold text-white mb-3">Diagnóstico de Claridad Financiera®</h2>
          <p className="text-white/70 leading-relaxed mb-6">
            Más de 40 indicadores financieros, comparación con tu sector, plan de acción a 90 días y una sesión de 45
            minutos con un Director Financiero senior. En 48 horas, por 297 € + IVA.
          </p>
          <a
            href="/diagnostico-financiero-pyme"
            className="inline-block font-bold px-6 py-3 rounded text-[#0A0A0A] hover:opacity-90"
            style={{ backgroundColor: DORADO }}
          >
            Ver cómo funciona
          </a>
        </div>

        {otros.length > 0 && (
          <nav className="mt-14" aria-label="Otras guías">
            <h2 className="text-lg font-semibold text-white mb-4">Otras guías</h2>
            <ul className="space-y-2">
              {otros.map((a) => (
                <li key={a.ruta}>
                  <a href={a.ruta} className="hover:underline" style={{ color: DORADO }}>
                    {a.h1}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-white/50 text-sm px-6">
        © {new Date().getFullYear()} L&amp;C Digital &amp; Consulting, S.L. — NIF B22652069 ·{" "}
        <a href="/aviso-legal" className="hover:text-white">Aviso Legal</a> ·{" "}
        <a href="/privacidad" className="hover:text-white">Privacidad</a> ·{" "}
        <a href="/cookies" className="hover:text-white">Cookies</a>
      </footer>
    </div>
  );
}
