import { Bar } from "@/web/design-system/charts/bar/bar";
import { BarChart } from "@/web/design-system/charts/bar/bar-chart";
import { BarTick, BarWhisker } from "@/web/design-system/charts/bar/bar-whisker";
import { BarXAxis } from "@/web/design-system/charts/bar/bar-x-axis";
import { boxPlotData } from "@/web/design-system/charts/bar/box-plot";
import { ChartFrame } from "@/web/design-system/charts/core/chart-frame";
import { ChartLegend } from "@/web/design-system/charts/core/chart-legend";
import { Gauge } from "@/web/design-system/charts/gauge/gauge";
import { Grid } from "@/web/design-system/charts/axes/grid";
import { HeatmapCells } from "@/web/design-system/charts/heatmap/heatmap-cells";
import { HeatmapChart } from "@/web/design-system/charts/heatmap/heatmap-chart";
import { HeatmapLegend } from "@/web/design-system/charts/heatmap/heatmap-legend";
import { HeatmapTooltip } from "@/web/design-system/charts/heatmap/heatmap-tooltip";
import { HeatmapXAxis } from "@/web/design-system/charts/heatmap/heatmap-x-axis";
import { HeatmapYAxis } from "@/web/design-system/charts/heatmap/heatmap-y-axis";
import { RadarArea } from "@/web/design-system/charts/radar/radar-area";
import { RadarAxis } from "@/web/design-system/charts/radar/radar-axis";
import { RadarChart } from "@/web/design-system/charts/radar/radar-chart";
import { RadarGrid } from "@/web/design-system/charts/radar/radar-grid";
import { RadarLabels } from "@/web/design-system/charts/radar/radar-labels";
import { RadialAxis } from "@/web/design-system/charts/radial/radial-axis";
import { RadialChart } from "@/web/design-system/charts/radial/radial-chart";
import { RadialLine } from "@/web/design-system/charts/radial/radial-line";
import { RadialScrubber } from "@/web/design-system/charts/radial/radial-scrubber";
import { Scatter } from "@/web/design-system/charts/scatter/scatter";
import { ScatterChart } from "@/web/design-system/charts/scatter/scatter-chart";
import { buildArcs } from "@/web/design-system/charts/sunburst/sunburst";
import { SunburstCenter } from "@/web/design-system/charts/sunburst/sunburst-center";
import { SunburstChart } from "@/web/design-system/charts/sunburst/sunburst-chart";
import { SunburstLabels } from "@/web/design-system/charts/sunburst/sunburst-labels";
import { SunburstSegment } from "@/web/design-system/charts/sunburst/sunburst-segment";
import { ChartTooltip } from "@/web/design-system/charts/tooltip/chart-tooltip";
import { XAxis } from "@/web/design-system/charts/axes/x-axis";
import { YAxis } from "@/web/design-system/charts/axes/y-axis";

import { readChartNumber } from "./read-chart-number";

const DAY = 86_400_000;
const START = Date.UTC(2026, 5, 1);

/** The same pseudo-random samples on every render. */
function samples(seed: number, mean: number, spread: number) {
  return Array.from({ length: 40 }, (_, index) => {
    const wave = Math.sin(seed * 12.9898 + index * 78.233) * 43_758.5453;
    return Math.round(mean + (wave - Math.floor(wave) - 0.5) * 2 * spread);
  });
}

const LATENCY = boxPlotData(
  [
    { endpoint: "/login", mean: 120, spread: 40 },
    { endpoint: "/search", mean: 260, spread: 90 },
    { endpoint: "/feed", mean: 190, spread: 60 },
    { endpoint: "/upload", mean: 420, spread: 120 },
  ].map((row, index) => ({
    endpoint: row.endpoint,
    values: [...samples(index + 1, row.mean, row.spread), row.mean + row.spread * 3],
  })),
);

const SESSIONS = Array.from({ length: 24 }, (_, month) => ({
  date: new Date(Date.UTC(2025, month, 1)),
  sessions: Math.round(140 + Math.sin(month / 3) * 90 + ((month * 11) % 40)),
  conversions: Math.round(70 + Math.cos(month / 2.5) * 55 + ((month * 7) % 35)),
}));

const ACTIVITY = Array.from({ length: 26 }, (_, week) => ({
  bin: week,
  bins: Array.from({ length: 7 }, (_, day) => ({
    bin: day,
    date: new Date(START + (week * 7 + day) * DAY),
    count: Math.max(0, Math.round(Math.sin(week * 0.7 + day * 1.3) * 4 + (day < 5 ? 4 : 1))),
  })),
}));
const ACTIVITY_ROWS = ACTIVITY.flatMap((week) => week.bins).map(({ date, count }) => ({
  date,
  count,
}));

const METRICS = [
  { key: "speed", label: "Speed" },
  { key: "quality", label: "Quality" },
  { key: "reach", label: "Reach" },
  { key: "cost", label: "Cost" },
  { key: "trust", label: "Trust" },
];
const CHANNELS = [
  {
    label: "Search",
    color: "var(--chart-1)",
    values: { speed: 72, quality: 68, reach: 70, cost: 75, trust: 65 },
  },
  {
    label: "Email",
    color: "var(--chart-2)",
    values: { speed: 45, quality: 90, reach: 42, cost: 88, trust: 92 },
  },
];

const HOURS = Array.from({ length: 24 }, (_, hour) => ({
  time: `${String(hour).padStart(2, "0")}:00`,
  // Quiet nights, a morning peak and a longer afternoon one.
  visits: Math.round(
    60 +
      Math.max(0, Math.sin(((hour - 6) / 14) * Math.PI)) * 380 +
      Math.max(0, Math.sin(((hour - 13) / 6) * Math.PI)) * 160,
  ),
}));

const PEAK_VISITS = Math.max(...HOURS.map((hour) => hour.visits));

const BUDGET = {
  name: "Budget",
  children: [
    {
      name: "Product",
      children: [
        { name: "Design", value: 30 },
        { name: "Engineering", value: 70 },
      ],
    },
    {
      name: "Growth",
      children: [
        { name: "Ads", value: 40 },
        { name: "Events", value: 15 },
      ],
    },
    { name: "Support", value: 25 },
  ],
};
const BUDGET_ARCS = buildArcs(BUDGET).arcs;

/** Distributions, cycles and parts of a whole. */
export function ChartsShapeSection() {
  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Response times"
        description="Per endpoint: median, middle half, range and outliers, in milliseconds."
        columns={[
          { key: "endpoint", label: "Endpoint" },
          { key: "boxMin", label: "Min" },
          { key: "boxMedian", label: "Median" },
          { key: "boxMax", label: "Max" },
        ]}
        rows={LATENCY}
      >
        <BarChart data={LATENCY} xDataKey="endpoint">
          <Grid horizontal />
          <BarWhisker highKey="boxMax" lowKey="boxMin" outliersKey="boxOutliers" />
          <Bar baseKey="boxQ1" dataKey="boxQ3" fill="var(--chart-1)" lineCap={4} />
          <BarTick valueKey="boxMedian" />
          <YAxis />
          <BarXAxis />
          <ChartTooltip
            rows={(point) => [
              {
                color: "var(--chart-1)",
                label: "Median",
                value: readChartNumber(point, "boxMedian"),
              },
            ]}
          />
        </BarChart>
      </ChartFrame>
      <ChartFrame
        title="Sessions and conversions"
        description="One dot per month."
        columns={[
          { key: "date", label: "Month" },
          { key: "sessions", label: "Sessions" },
          { key: "conversions", label: "Conversions" },
        ]}
        rows={SESSIONS}
      >
        <div className="flex flex-col gap-3">
          <ScatterChart data={SESSIONS}>
            <Grid horizontal />
            <Scatter dataKey="sessions" fill="var(--chart-1)" />
            <Scatter dataKey="conversions" fill="var(--chart-2)" />
            <XAxis />
            <ChartTooltip />
          </ScatterChart>
          <ChartLegend
            showValue={false}
            items={[
              { label: "Sessions", value: 0, color: "var(--chart-1)" },
              { label: "Conversions", value: 0, color: "var(--chart-2)" },
            ]}
          />
        </div>
      </ChartFrame>
      <ChartFrame
        title="Activity"
        description="Commits per day over six months."
        columns={[
          { key: "date", label: "Day" },
          { key: "count", label: "Commits" },
        ]}
        rows={ACTIVITY_ROWS}
      >
        <div className="flex flex-col gap-2">
          <HeatmapChart data={ACTIVITY} gap={3} layout="fluid">
            <HeatmapCells />
            <HeatmapXAxis />
            <HeatmapYAxis />
            <HeatmapTooltip />
          </HeatmapChart>
          <HeatmapLegend />
        </div>
      </ChartFrame>
      <ChartFrame
        title="Channels"
        description="Five scores out of 100 per channel."
        columns={[{ key: "label", label: "Channel" }]}
        rows={CHANNELS}
      >
        <div className="flex flex-col items-center gap-3">
          <RadarChart data={CHANNELS} metrics={METRICS} size={300}>
            <RadarGrid />
            <RadarAxis />
            <RadarLabels />
            {CHANNELS.map((channel, index) => (
              <RadarArea index={index} key={channel.label} />
            ))}
          </RadarChart>
          <ChartLegend
            showValue={false}
            items={CHANNELS.map(({ label, color }) => ({ label, color, value: 0 }))}
          />
        </div>
      </ChartFrame>
      <ChartFrame
        title="Visits by hour"
        description="A day on a clock face, midnight at the top."
        columns={[
          { key: "time", label: "Hour" },
          { key: "visits", label: "Visits" },
        ]}
        rows={HOURS}
      >
        <RadialChart
          data={HOURS}
          maxWidth={360}
          series={[{ dataKey: "visits", label: "Visits", color: "var(--chart-1)" }]}
          xDataKey="time"
        >
          <RadialAxis />
          <RadialLine dataKey="visits" maxValue={PEAK_VISITS} />
          <RadialScrubber />
        </RadialChart>
      </ChartFrame>
      <ChartFrame
        title="Storage"
        description="Space used on your plan."
        columns={[
          { key: "label", label: "Measure" },
          { key: "value", label: "Percent" },
        ]}
        rows={[{ label: "Storage used", value: 72 }]}
      >
        <Gauge centerValue={72} defaultLabel="Storage used" suffix="%" value={72} />
      </ChartFrame>
      <ChartFrame
        title="Budget"
        description="Where the money goes, by team then by line. Select a ring to zoom in."
        columns={[
          { key: "name", label: "Line" },
          { key: "value", label: "Thousands" },
        ]}
        rows={BUDGET_ARCS.map((arc) => ({ name: arc.name, value: arc.value }))}
      >
        <SunburstChart className="mx-auto" data={BUDGET} size={320}>
          {BUDGET_ARCS.map((arc) => (
            <SunburstSegment index={arc.arcIndex} key={arc.id} />
          ))}
          <SunburstCenter />
          <SunburstLabels />
        </SunburstChart>
      </ChartFrame>
    </div>
  );
}
