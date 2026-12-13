import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Panel } from "@/components/panel";
import WeatherIcon from "@/components/weather-icon";
import { useUnits } from "@/context/units-provider";
import { cn } from "@/lib/utils";
import { formatLocal, ribbonColor } from "@/lib/weather";
import { upcomingHours, type Forecast } from "@/lib/forecast";
import { useNow } from "@/hooks/use-now";

interface HourlyTemperatureProps {
  forecast: Forecast;
}

/** Width of one hour column; the chart scrolls sideways below this. */
const COLUMN = 45;

const HourlyTemperature = ({ forecast }: HourlyTemperatureProps) => {
  const { tempValue, temp, speed } = useUnits();
  const now = useNow(60_000) / 1000;
  const { tz, step } = forecast;
  // 24 hours ahead: 24 hourly points, or 9 three-hourly ones (now + 8).
  const points = upcomingHours(forecast, now, step === 1 ? 24 : 9);

  const hours = points.map((item, i) => ({
    key: item.dt,
    time: i === 0 ? "Now" : formatLocal(item.dt, tz, "ha").toLowerCase(),
    value: tempValue(item.temp),
    celsius: item.temp,
    weather: { icon: item.icon, description: item.description },
    pop: Math.round(item.pop * 100),
    wind: item.wind,
  }));

  const temps = hours.map((h) => h.celsius);
  const cMin = Math.min(...temps);
  const cMax = Math.max(...temps);

  return (
    <Panel
      title="Next 24 hours"
      meta={step === 1 ? "Every hour" : "Every 3 hours"}
      bodyClassName="p-0 sm:p-0"
    >
      {/* Chart and columns share one scroller so each point sits above its column. */}
      <div className="overflow-x-auto [scrollbar-width:none]">
        <div className="px-2" style={{ minWidth: hours.length * COLUMN }}>
          {/* Line coloured by the temperature ribbon: warm at the top, cold at the bottom. */}
          <div
            className="h-[110px] pt-4 sm:h-[130px]"
            style={{ paddingInline: `calc(100% / ${hours.length * 2})` }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={hours}
                margin={{ top: 6, right: 0, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ribbonStroke" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={ribbonColor(cMax)} />
                    <stop offset="100%" stopColor={ribbonColor(cMin)} />
                  </linearGradient>
                  <linearGradient id="ribbonFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={ribbonColor(cMax)}
                      stopOpacity={0.18}
                    />
                    <stop
                      offset="100%"
                      stopColor={ribbonColor(cMin)}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" hide />
                <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
                <Tooltip
                  cursor={{ stroke: "var(--rule)", strokeWidth: 1 }}
                  isAnimationActive={false}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const h = payload[0].payload as (typeof hours)[number];
                    return (
                      <div className="tabular rounded-md border bg-popover px-3 py-2 text-sm shadow-overlay">
                        <p className="font-medium">
                          {h.time} · {temp(h.celsius)}
                        </p>
                        <p className="text-xs text-muted-foreground first-letter:uppercase">
                          {h.weather.description} · {h.pop}% rain ·{" "}
                          {speed(h.wind)}
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="url(#ribbonStroke)"
                  strokeWidth={2.5}
                  fill="url(#ribbonFill)"
                  dot={false}
                  activeDot={{
                    r: 4,
                    strokeWidth: 2,
                    stroke: "var(--surface)",
                    fill: "var(--fg)",
                  }}
                  animationDuration={500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Columns aligned under the chart */}
          <ol
            aria-label="Hourly forecast"
            className="grid grid-flow-col pb-4 [grid-auto-columns:1fr]"
          >
            {hours.map((h, i) => (
              <li
                key={h.key}
                className="flex flex-col items-center gap-2 pt-3"
              >
                <span
                  className={cn(
                    "tabular text-xs font-medium",
                    i === 0 ? "text-ember" : "text-muted-foreground",
                  )}
                >
                  {h.time}
                </span>
                <WeatherIcon
                  iconCode={h.weather.icon}
                  size={22}
                  label={h.weather.description}
                />
                <span className="tabular text-base font-medium">
                  {temp(h.celsius)}
                </span>
                <span
                  className={cn(
                    "tabular text-xs",
                    h.pop >= 20 ? "text-rain" : "text-muted-foreground/70",
                  )}
                  aria-label={`${h.pop}% chance of rain`}
                >
                  {h.pop}%
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Panel>
  );
};

export default HourlyTemperature;
