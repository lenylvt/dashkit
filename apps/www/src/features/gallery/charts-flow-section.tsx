import { useQuery } from "@tanstack/react-query";
import type { FeatureCollection, Geometry } from "geojson";
import type { Topology } from "topojson-specification";
import { z } from "zod";

import { ChartFrame } from "@/web/design-system/charts/core/chart-frame";
import { ChoroplethChart } from "@/web/design-system/charts/choropleth/choropleth-chart";
import type { ChoroplethFeatureProperties } from "@/web/design-system/charts/choropleth/choropleth-context";
import { ChoroplethFeature } from "@/web/design-system/charts/choropleth/choropleth-feature";
import { ChoroplethTooltip } from "@/web/design-system/charts/choropleth/choropleth-tooltip";
import { GanttAxis } from "@/web/design-system/charts/gantt/gantt-axis";
import { GanttBars } from "@/web/design-system/charts/gantt/gantt-bars";
import { GanttChart } from "@/web/design-system/charts/gantt/gantt-chart";
import { GanttDependencies } from "@/web/design-system/charts/gantt/gantt-dependencies";
import { GanttGrid } from "@/web/design-system/charts/gantt/gantt-grid";
import { GanttLabel, GanttLabels } from "@/web/design-system/charts/gantt/gantt-labels";
import { GanttScaleToggle } from "@/web/design-system/charts/gantt/gantt-scale-toggle";
import { GanttToday } from "@/web/design-system/charts/gantt/gantt-today";
import { GanttTooltip } from "@/web/design-system/charts/gantt/gantt-tooltip";
import { SankeyChart } from "@/web/design-system/charts/sankey/sankey-chart";
import { SankeyLink } from "@/web/design-system/charts/sankey/sankey-link";
import { SankeyNode } from "@/web/design-system/charts/sankey/sankey-node";
import { SankeyTooltip } from "@/web/design-system/charts/sankey/sankey-tooltip";

const TRAFFIC = {
  nodes: [
    { name: "Search" },
    { name: "Social" },
    { name: "Email" },
    { name: "Pricing" },
    { name: "Docs" },
    { name: "Signed up" },
    { name: "Left" },
  ],
  links: [
    { source: 0, target: 3, value: 3100 },
    { source: 0, target: 4, value: 2800 },
    { source: 1, target: 3, value: 1900 },
    { source: 1, target: 4, value: 600 },
    { source: 2, target: 3, value: 2100 },
    { source: 3, target: 5, value: 4500 },
    { source: 3, target: 6, value: 2600 },
    { source: 4, target: 5, value: 1400 },
    { source: 4, target: 6, value: 2000 },
  ],
};
const TRAFFIC_ROWS = TRAFFIC.links.map((link) => ({
  from: TRAFFIC.nodes[link.source]?.name ?? "",
  to: TRAFFIC.nodes[link.target]?.name ?? "",
  value: link.value,
}));

const TODAY = new Date(Date.UTC(2026, 10, 18));
// The plan starts a week before today, so the chart opens on work in progress.
const day = (offset: number) => new Date(TODAY.getTime() + (offset + 21) * 86_400_000);
const PLAN_CONFIG = {
  design: { label: "Design", color: "var(--chart-1)" },
  build: { label: "Build", color: "var(--chart-2)" },
  launch: { label: "Launch", color: "var(--chart-3)" },
};
const PLAN = [
  {
    id: "research",
    name: "Research",
    segments: [{ start: day(-28), end: day(-14), kind: "design" }],
    progress: 1,
    dependencies: [],
  },
  {
    id: "design",
    name: "Design",
    segments: [{ start: day(-14), end: day(4), kind: "design" }],
    progress: 0.8,
    dependencies: [{ id: "research" }],
  },
  {
    id: "build",
    name: "Build",
    segments: [{ start: day(0), end: day(30), kind: "build" }],
    progress: 0.2,
    dependencies: [{ id: "design" }],
  },
  {
    id: "launch",
    name: "Launch",
    segments: [{ start: day(30), end: day(38), kind: "launch" }],
    dependencies: [{ id: "build" }],
  },
];
const PLAN_ROWS = PLAN.map(({ name, segments }) => ({
  name,
  start: segments[0]?.start,
  end: segments[0]?.end,
}));

const VISITORS_BY_COUNTRY = new Map([
  ["United States of America", 18],
  ["Germany", 17],
  ["United Kingdom", 12],
  ["India", 11],
  ["France", 9],
  ["Canada", 8],
  ["Brazil", 7],
  ["Japan", 4],
]);
const COUNTRY_ROWS = [...VISITORS_BY_COUNTRY].map(([country, visitors]) => ({ country, visitors }));

const countryVisitors = (name: unknown) =>
  typeof name === "string" ? VISITORS_BY_COUNTRY.get(name) : undefined;
function countryColor(visitors: number | undefined) {
  if (visitors === undefined) {
    return "var(--color-fill)";
  }
  if (visitors >= 15) {
    return "var(--chart-scale-05)";
  }
  if (visitors >= 9) {
    return "var(--chart-scale-04)";
  }
  if (visitors >= 5) {
    return "var(--chart-scale-03)";
  }
  return "var(--chart-scale-02)";
}

// world-atlas is TopoJSON: one parse where it enters, then GeoJSON for the map.
const topologySchema = z.custom<Topology>(
  (value) =>
    z
      .object({ type: z.literal("Topology"), objects: z.object({ countries: z.object({}) }) })
      .safeParse(value).success,
);
const worldQuery = {
  queryKey: ["gallery", "world-110m"],
  queryFn: async (): Promise<FeatureCollection<Geometry, ChoroplethFeatureProperties>> => {
    const [{ feature }, atlas] = await Promise.all([
      import("topojson-client"),
      import("world-atlas/countries-110m.json"),
    ]);
    const topology = topologySchema.parse(atlas.default);
    const countries = topology.objects.countries;
    const shapes = countries ? feature(topology, countries) : undefined;
    const features = shapes && "features" in shapes ? shapes.features : [];
    return {
      type: "FeatureCollection",
      features: features.map((shape) => ({ ...shape, properties: { ...shape.properties } })),
    };
  },
  staleTime: Number.POSITIVE_INFINITY,
};

function WorldMap() {
  const world = useQuery(worldQuery);
  if (!world.data) {
    return <div className="aspect-video w-full rounded-md bg-fill" />;
  }
  return (
    <ChoroplethChart aspectRatio="16 / 9" data={world.data}>
      <ChoroplethFeature
        getFeatureColor={(country) => countryColor(countryVisitors(country.properties?.name))}
      />
      <ChoroplethTooltip />
    </ChoroplethChart>
  );
}

/** Flows between steps, plans over time and values on a map. */
export function ChartsFlowSection() {
  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Traffic flow"
        minWidth="wide"
        description="Where visitors come from, the page they land on, and whether they sign up."
        columns={[
          { key: "from", label: "From" },
          { key: "to", label: "To" },
          { key: "value", label: "Visitors" },
        ]}
        rows={TRAFFIC_ROWS}
      >
        <SankeyChart aspectRatio="16 / 9" data={TRAFFIC} nodePadding={24} nodeWidth={12}>
          <SankeyLink />
          <SankeyNode lineCap={4} />
          <SankeyTooltip />
        </SankeyChart>
      </ChartFrame>
      <ChartFrame
        title="Launch plan"
        description="Each phase, its progress and what it waits for."
        columns={[
          { key: "name", label: "Phase" },
          { key: "start", label: "Start" },
          { key: "end", label: "End" },
        ]}
        rows={PLAN_ROWS}
      >
        <GanttChart config={PLAN_CONFIG} data={PLAN} today={TODAY}>
          <GanttLabels title="Phase" width={140}>
            {(row) => <GanttLabel>{row.name}</GanttLabel>}
          </GanttLabels>
          <GanttAxis position="top" />
          <GanttToday />
          <GanttGrid />
          <GanttBars />
          <GanttDependencies />
          <GanttTooltip />
        </GanttChart>
        <div className="mt-3 flex">
          <GanttScaleToggle />
        </div>
      </ChartFrame>
      <ChartFrame
        title="Visitors by country"
        description="Thousands of unique visitors this month."
        columns={[
          { key: "country", label: "Country" },
          { key: "visitors", label: "Visitors" },
        ]}
        rows={COUNTRY_ROWS}
      >
        <WorldMap />
      </ChartFrame>
    </div>
  );
}
