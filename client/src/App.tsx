import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import CookieBanner from "./components/CookieBanner";
import MainHome from "./pages/MainHome";
import Home from "./pages/Home";
import S2Home from "./pages/S2Home";
import HosteleriaHome from "./pages/HosteleriaHome";
import ConstruccionHome from "./pages/ConstruccionHome";
import ServiciosProfesionalesHome from "./pages/ServiciosProfesionalesHome";
import Privacidad from "./pages/Privacidad";
import AvisoLegal from "./pages/AvisoLegal";
import Cookies from "./pages/Cookies";
import Condiciones from "./pages/Condiciones";
import Gracias from "./pages/Gracias";
import Articulo from "./pages/Articulo";


function Router() {
  return (
    <Switch>
      <Route path={"/"} component={MainHome} />
      <Route path={"/diagnostico-financiero-pyme"} component={Home} />
      <Route path={"/direccion-financiera-mensual"} component={S2Home} />
      <Route path={"/direccion-financiera-hosteleria"} component={HosteleriaHome} />
      <Route path={"/direccion-financiera-construccion"} component={ConstruccionHome} />
      <Route path={"/direccion-financiera-servicios-profesionales"} component={ServiciosProfesionalesHome} />
      <Route path={"/privacidad"} component={Privacidad} />
      <Route path={"/aviso-legal"} component={AvisoLegal} />
      <Route path={"/cookies"} component={Cookies} />
      <Route path={"/condiciones"} component={Condiciones} />
      <Route path={"/gracias"} component={Gracias} />
      <Route path={"/guias/:slug"} component={Articulo} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
          <CookieBanner />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
