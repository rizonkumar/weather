import type { PropsWithChildren } from "react";
import Header from "@/components/header";

const Layout = ({ children }: PropsWithChildren) => {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Header />
      <main
        id="main"
        className="mx-auto w-full max-w-6xl grow px-4 pt-6 pb-16 sm:px-6 sm:pt-10"
      >
        {children}
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>Built by Rizon Kumar Rahi</p>
          <p>
            Weather data by{" "}
            <a
              href="https://openweathermap.org/"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline-offset-4 hover:text-foreground hover:underline"
            >
              OpenWeather
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
