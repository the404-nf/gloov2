import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/albert-sans/400.css";
import "@fontsource/albert-sans/500.css";
import "@fontsource/albert-sans/600.css";
import "@fontsource/inter-tight/600.css";
import "@fontsource/inter-tight/700.css";
import "@fontsource/inter-tight/800.css";
import "@fontsource/jetbrains-mono/400.css";
// Roda's faces, used only inside the client's areas.
import "@fontsource/archivo/700.css";
import "@fontsource/archivo/800.css";
import "@fontsource/barlow-condensed/800-italic.css";
import "@fontsource/caprasimo/400.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "./tokens/tokens.css";
import "./base.css";
import "./roda/roda.css";
import { App } from "./App.tsx";
import { useLang } from "./i18n/lang.ts";
import { setFavicon } from "./components/GlooLogo.tsx";

/** A new language remounts the app, so every text is read again in it, with no reload. */
function Root() { const { lang } = useLang(); return <App key={lang} />; }
setFavicon();
createRoot(document.getElementById("root")!).render(<StrictMode><Root /></StrictMode>);
