import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Cloudy,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface WeatherIconProps {
  iconCode: string;
  className?: string;
  size?: number;
  /** Accessible label; omit when the condition is already written next to it. */
  label?: string;
}

/**
 * Static glyph for an OpenWeather icon code, coloured by meaning:
 * sun = ember, precipitation = cold, night and cloud = muted ink.
 */
const GLYPHS: Record<string, [LucideIcon, string]> = {
  "01d": [Sun, "text-ember"],
  "01n": [Moon, "text-muted-foreground"],
  "02d": [CloudSun, "text-ember"],
  "02n": [CloudMoon, "text-muted-foreground"],
  "03": [Cloud, "text-muted-foreground"],
  "04": [Cloudy, "text-muted-foreground"],
  "09": [CloudDrizzle, "text-rain"],
  "10": [CloudRain, "text-rain"],
  "11": [CloudLightning, "text-foreground"],
  "13": [CloudSnow, "text-rain"],
  "50": [CloudFog, "text-muted-foreground"],
};

export default function WeatherIcon({ iconCode, className, size = 24, label }: WeatherIconProps) {
  const code = iconCode || "01d";
  const [Icon, tone] = GLYPHS[code] ?? GLYPHS[code.slice(0, 2)] ?? GLYPHS["03"];

  return (
    <Icon
      width={size}
      height={size}
      className={cn("shrink-0", tone, className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    />
  );
}
