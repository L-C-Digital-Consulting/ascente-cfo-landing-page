import { useEffect } from "react";
import { registrarSolicitud } from "@/lib/conversiones";

export default function Gracias() {
  useEffect(() => {
    document.title = "Solicitud recibida | L&C CFO®";
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    robots.setAttribute("content", "noindex, nofollow");
    registrarSolicitud();
  }, []);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#0A0A0A" }}>
      <header className="px-6 py-5 border-b border-white/10">
        <a href="/">
          <img src="/logo-lc-negro.png" alt="L&C CFO®" className="h-12 w-auto object-contain mix-blend-screen" />
        </a>
      </header>
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-xl text-center">
          <p className="text-[#C9A84C] text-sm font-semibold uppercase tracking-widest mb-4">
            Diagnóstico de Claridad Financiera®
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Hemos recibido tu solicitud
          </h1>
          <p className="text-white/70 leading-relaxed mb-4">
            Te escribimos por email con los siguientes pasos. Si en unos minutos no lo ves, revisa la carpeta de
            correo no deseado.
          </p>
          <p className="text-white/70 leading-relaxed mb-10">
            Cuando tengamos tu documentación, en 48 horas tienes el diagnóstico y fijamos la sesión de 45 minutos.
          </p>
          <a
            href="/diagnostico-financiero-pyme"
            className="inline-block text-sm px-6 py-3 rounded border border-[#C9A84C] text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#0A0A0A] transition-colors"
          >
            Volver a la página del Diagnóstico
          </a>
        </div>
      </main>
    </div>
  );
}
