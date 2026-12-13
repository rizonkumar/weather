import { Link } from "react-router";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/theme-provider";
import { useUnits } from "@/context/units-provider";
import { cn } from "@/lib/utils";
import CitySearch from "./city-search";
import { Logo } from "./logo";

function ThemeToggle() {
  const { resolvedTheme, theme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const label = `Switch to ${isDark ? "light" : "dark"} theme`;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={theme === "system" ? `${label} (now following your system)` : label}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground active:bg-surface-2/70"
    >
      {/* Shows the current state; the label describes the action. */}
      {isDark ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
    </button>
  );
}

function UnitsToggle() {
  const { units, setUnits } = useUnits();
  const options = [
    { value: "metric", label: "°C", name: "Celsius" },
    { value: "imperial", label: "°F", name: "Fahrenheit" },
  ] as const;

  return (
    <div
      role="radiogroup"
      aria-label="Temperature units"
      className="inline-flex h-9 shrink-0 items-center rounded-md border bg-surface p-[3px]"
    >
      {options.map((opt) => {
        const active = units === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.name}
            onClick={() => setUnits(opt.value)}
            className={cn(
              "tabular h-full min-w-8 rounded-[4px] px-2 text-sm font-medium transition-colors duration-150",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:h-16 sm:gap-6 sm:px-6">
        <Link to="/" aria-label="Weather, home" className="shrink-0 rounded-md">
          <Logo className="[&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
        </Link>

        <div className="min-w-0 flex-1 sm:max-w-sm">
          <CitySearch />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <UnitsToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export default Header;
