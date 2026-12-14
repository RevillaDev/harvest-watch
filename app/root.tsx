import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import { EnfenAlertBanner } from "~/features/el-nino";
import { getEnfenAlertNotice } from "~/features/el-nino/composition.server";
import { AppShell } from "~/shared/ui/templates/AppShell";

import type { Route } from "./+types/root";
import "./app.css";

const SITE_SECTIONS = [
  { label: "Panel nacional", href: "/" },
  { label: "El Niño hoy", href: "/el-nino" },
  { label: "Zonas afectadas", href: "/zonas-afectadas" },
  { label: "Precios", href: "/precios" },
] as const;

const DATA_SOURCES = [
  "ENFEN",
  "NOAA CPC",
  "INDECI",
  "MIDAGRI (SISAP)",
  "CENEPRED (SIGRID)",
  "BCRP",
] as const;

export async function loader() {
  return { enfenAlertNotice: await getEnfenAlertNotice() };
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  const { enfenAlertNotice } = loaderData;

  return (
    <AppShell
      sections={SITE_SECTIONS}
      dataSources={DATA_SOURCES}
      notice={enfenAlertNotice ? <EnfenAlertBanner notice={enfenAlertNotice} /> : null}
    >
      <Outlet />
    </AppShell>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Algo salió mal";
  let details = "Ocurrió un error inesperado.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404 ? "No encontramos la página que buscas." : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="container mx-auto p-4 pt-16">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full overflow-x-auto p-4">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
