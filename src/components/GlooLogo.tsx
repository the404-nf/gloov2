import logo from "../brand/gloo-logo.svg?raw";
import icon from "../brand/gloo-icon.svg?raw";

/** Gloo's own logo, from Leandro's files as they are: always pink, in light and dark. The wordmark is never shown
 *  under 16px high; below that, the icon. It belongs to Gloo's frame and never to a design system's content. */
export function GlooLogo({ size }: { size: "sidebar" | "entry" }) {
  return <span className="gloo-logo" data-size={size} role="img" aria-label="Gloo" dangerouslySetInnerHTML={{ __html: logo }} />;
}

/** The icon as the browser tab's icon (favicon), in the dev build and in the one-file share build alike. */
export function setFavicon() {
  const l = document.querySelector<HTMLLinkElement>("link[rel=icon]") ?? document.head.appendChild(Object.assign(document.createElement("link"), { rel: "icon" }));
  l.type = "image/svg+xml";
  l.href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(icon);
}
