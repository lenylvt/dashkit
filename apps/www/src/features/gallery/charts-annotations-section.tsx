import { curveMonotoneX } from "d3-shape";

import { Band } from "@/web/design-system/charts/annotations/band";
import { ChartCallout } from "@/web/design-system/charts/annotations/chart-callout";
import { ReferenceArea } from "@/web/design-system/charts/annotations/reference-area";
import { TrendLine } from "@/web/design-system/charts/annotations/trend-line";
import { AreaChart } from "@/web/design-system/charts/area/area-chart";
import { Area } from "@/web/design-system/charts/area/area";
import { AreaChartLoading } from "@/web/design-system/charts/area/area-chart-loading";
import { Grid } from "@/web/design-system/charts/axes/grid";
import { XAxis } from "@/web/design-system/charts/axes/x-axis";
import { BarChartLoading } from "@/web/design-system/charts/bar/bar-chart-loading";
import { ChartBrush } from "@/web/design-system/charts/brush/chart-brush";
import { ChartBrushLayout } from "@/web/design-system/charts/brush/chart-brush-layout";
import { ChartFrame } from "@/web/design-system/charts/core/chart-frame";
import { Line } from "@/web/design-system/charts/line/line";
import { LineChart } from "@/web/design-system/charts/line/line-chart";
import { LineChartLoading } from "@/web/design-system/charts/line/line-chart-loading";
import { ChartMarkers } from "@/web/design-system/charts/markers/chart-markers";
import type { ChartMarker } from "@/web/design-system/charts/markers/marker-group";
import { ChartShaderReveal } from "@/web/design-system/charts/shader-reveal/chart-shader-reveal";
import { ChartTooltip } from "@/web/design-system/charts/tooltip/chart-tooltip";
import { BellIcon, StarIcon, ToolIcon } from "@/web/design-system/foundations/icons";
import { Card } from "@/web/design-system/primitives/card";
import { Icon } from "@/web/design-system/primitives/icon";

import { readChartNumber } from "./read-chart-number";

const DAY_MS = 86_400_000;
const START = Date.UTC(2026, 9, 1);
const dayAt = (index: number) => new Date(START + index * DAY_MS);

const VISITS = Array.from({ length: 45 }, (_, day) => ({
  date: dayAt(day),
  visits: Math.round(420 + day * 9 + Math.sin(day * 0.6) * 70),
}));

const LATENCY = Array.from({ length: 30 }, (_, day) => {
  const p50 = Math.round(180 + Math.sin(day * 0.5) * 30 + day);
  return { date: dayAt(day), p50, lower: p50 - 40, upper: p50 + 55 };
});

const RELEASES: Array<ChartMarker> = [
  {
    date: dayAt(6),
    icon: <Icon icon={ToolIcon} size="small" />,
    title: "v2.4 released",
    description: "Faster exports",
  },
  {
    date: dayAt(18),
    icon: <Icon icon={BellIcon} size="small" />,
    title: "Email campaign",
    description: "Sent to 12,000 people",
  },
  { date: dayAt(18), icon: <Icon icon={StarIcon} size="small" />, title: "Featured on the blog" },
];

const PEAK = VISITS.reduce((best, row) => (row.visits > best.visits ? row : best));

const VISIT_COLUMNS = [
  { key: "date", label: "Day" },
  { key: "visits", label: "Visits" },
] as const;

const LATENCY_COLUMNS = [
  { key: "date", label: "Day" },
  { key: "p50", label: "Median (ms)" },
  { key: "lower", label: "Low (ms)" },
  { key: "upper", label: "High (ms)" },
] as const;

const BRUSH_STRIP_MARGIN = { top: 4, right: 16, bottom: 4, left: 16 };

/** What a time chart can carry on top of its series: zoom, notes, trends, targets, ranges, loading and reveal. */
export function ChartsAnnotationsSection() {
  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Visits, zoomable"
        description="Drag across the strip below the chart to zoom into a range."
        columns={VISIT_COLUMNS}
        rows={VISITS}
      >
        <ChartBrushLayout
          data={VISITS}
          enabled
          height={64}
          brushStrip={(brush) => (
            <LineChart
              animationDuration={0}
              className="size-full"
              data={VISITS}
              margin={BRUSH_STRIP_MARGIN}
              status="ready"
              aspectRatio="unset"
            >
              <Line animate={false} dataKey="visits" showHighlight={false} />
              <ChartBrush
                initialSelection={brush.brushSelection ?? undefined}
                onSelectionChange={brush.onBrushSelectionChange}
              />
            </LineChart>
          )}
        >
          {(brush) => (
            <LineChart
              data={VISITS}
              xDomain={brush.xDomain}
              xDomainSlotCount={brush.xDomainSlotCount}
              tweenYDomainOnXDomainChange
            >
              <Grid horizontal />
              <Line dataKey="visits" />
              <XAxis />
              <ChartTooltip
                rows={(point) => [
                  {
                    color: "var(--chart-1)",
                    label: "Visits",
                    value: readChartNumber(point, "visits"),
                  },
                ]}
              />
            </LineChart>
          )}
        </ChartBrushLayout>
      </ChartFrame>

      <ChartFrame
        title="Visits with notes"
        description="A callout names the peak, markers show releases, a trend line shows the direction and the band the target range."
        columns={VISIT_COLUMNS}
        rows={VISITS}
      >
        <LineChart data={VISITS} margin={{ top: 48 }}>
          <Grid horizontal />
          <ReferenceArea y1={500} y2={650} showMarkers strokeStyle="dashed" />
          <Line dataKey="visits" curve={curveMonotoneX} />
          <TrendLine dataKey="visits" stroke="var(--chart-2)" />
          <ChartCallout dataKey="visits" x={PEAK.date} label={`Peak · ${PEAK.visits}`} />
          <ChartMarkers items={RELEASES} />
          <XAxis />
          <ChartTooltip
            rows={(point) => [
              { color: "var(--chart-1)", label: "Visits", value: readChartNumber(point, "visits") },
            ]}
          />
        </LineChart>
      </ChartFrame>

      <ChartFrame
        title="Response time"
        description="The median, inside the band between the fastest and slowest tenth of requests."
        columns={LATENCY_COLUMNS}
        rows={LATENCY}
      >
        <AreaChart data={LATENCY}>
          <Grid horizontal />
          <Band
            upperKey="upper"
            lowerKey="lower"
            label="Range"
            fill="var(--chart-1)"
            fillOpacity={0.16}
          />
          <Area dataKey="p50" dither fill="var(--chart-1)" />
          <XAxis />
          <ChartTooltip
            rows={(point) => [
              { color: "var(--chart-1)", label: "Median", value: readChartNumber(point, "p50") },
            ]}
          />
          <ChartShaderReveal palette="accent" fill={false} />
        </AreaChart>
      </ChartFrame>

      <Card.Root>
        <Card.Panel>
          <div className="grid gap-6 md:grid-cols-3">
            <LineChartLoading />
            <AreaChartLoading />
            <BarChartLoading />
          </div>
        </Card.Panel>
      </Card.Root>
    </div>
  );
}
