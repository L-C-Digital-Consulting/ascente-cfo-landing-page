/**
 * Medición de solicitudes del Diagnóstico.
 *
 * - enlaceTally(): añade al enlace de Tally los parámetros utm_* y gclid/oaiclid con los que
 *   llegó el visitante, para que Tally los guarde como campos ocultos y lleguen al CRM.
 *   No guarda nada en el navegador: solo lee la URL actual.
 * - registrarSolicitud(): se llama en /gracias (Tally redirige ahí al enviar). Solo mide si el
 *   visitante aceptó las cookies (lc_cookies_ok === "1"); si acepta después, CookieBanner la
 *   vuelve a llamar.
 */

export const TALLY_BASE = "https://tally.so/r/ZjGg0z";

const PARAMS_ORIGEN = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export function enlaceTally(): string {
  if (typeof window === "undefined") return TALLY_BASE;
  const actual = new URLSearchParams(window.location.search);
  const salida = new URLSearchParams();
  for (const p of PARAMS_ORIGEN) {
    const v = actual.get(p);
    if (v) salida.set(p, v.slice(0, 100));
  }
  salida.set("pagina", window.location.pathname);
  return `${TALLY_BASE}?${salida.toString()}`;
}

/**
 * Píxel de conversiones de OpenAI (ChatGPT Ads).
 * PENDIENTE: pegar aquí el código que da Ads Manager → Conversiones al crear la fuente de datos.
 * No se carga nada hasta entonces, y nunca sin consentimiento. Al activarlo hay que nombrar
 * a OpenAI en el banner de cookies y en /cookies.
 */
function cargarPixelOpenAI(): void {
  // Sin código del píxel todavía.
}

let registrada = false;

export function registrarSolicitud(): void {
  if (registrada || typeof window === "undefined") return;
  if (window.location.pathname !== "/gracias") return;
  if (localStorage.getItem("lc_cookies_ok") !== "1") return;
  registrada = true;
  const params = new URLSearchParams(window.location.search);
  if (typeof window.gtag === "function") {
    window.gtag("event", "generate_lead", {
      form: "diagnostico",
      origen: params.get("utm_source") ?? "directo",
      campana: params.get("utm_campaign") ?? "",
    });
  }
  cargarPixelOpenAI();
}
