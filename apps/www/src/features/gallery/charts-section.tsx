import { AreaChart } from "@/web/design-system/charts/area/area-chart";
import { Area } from "@/web/design-system/charts/area/area";
import { Bar } from "@/web/design-system/charts/bar/bar";
import { BarChart } from "@/web/design-system/charts/bar/bar-chart";
import { BarXAxis } from "@/web/design-system/charts/bar/bar-x-axis";
import { ChartFrame } from "@/web/design-system/charts/core/chart-frame";
import { ChartLegend } from "@/web/design-system/charts/core/chart-legend";
import { FunnelChart } from "@/web/design-system/charts/funnel/funnel-chart";
import { Grid } from "@/web/design-system/charts/axes/grid";
import { Line } from "@/web/design-system/charts/line/line";
import { LineChart } from "@/web/design-system/charts/line/line-chart";
import { PieCenter } from "@/web/design-system/charts/pie/pie-center";
import { PieChart } from "@/web/design-system/charts/pie/pie-chart";
import { PieSlice } from "@/web/design-system/charts/pie/pie-slice";
import { Ring } from "@/web/design-system/charts/ring/ring";
import { RingCenter } from "@/web/design-system/charts/ring/ring-center";
import { RingChart } from "@/web/design-system/charts/ring/ring-chart";
import {
  AreaSparkline,
  BarSparkline,
  LineSparkline,
} from "@/web/design-system/charts/sparkline/sparkline";
import { ChartTooltip } from "@/web/design-system/charts/tooltip/chart-tooltip";
import { XAxis } from "@/web/design-system/charts/axes/x-axis";

import { readChartNumber } from "./read-chart-number";

const SERIES_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

const READERS = [
  { date: new Date("2026-06-01"), readers: 1200 },
  { date: new Date("2026-07-01"), readers: 1350 },
  { date: new Date("2026-08-01"), readers: 1100 },
  { date: new Date("2026-09-01"), readers: 1450 },
  { date: new Date("2026-10-01"), readers: 1380 },
  { date: new Date("2026-11-01"), readers: 1520 },
];

const SIGNUPS = [
  { date: new Date("2026-06-01"), signups: 186 },
  { date: new Date("2026-07-01"), signups: 305 },
  { date: new Date("2026-08-01"), signups: 237 },
  { date: new Date("2026-09-01"), signups: 173 },
  { date: new Date("2026-10-01"), signups: 209 },
  { date: new Date("2026-11-01"), signups: 264 },
];

const REVENUE = [
  { month: "Jun", revenue: 12_000, profit: 4500 },
  { month: "Jul", revenue: 15_500, profit: 5200 },
  { month: "Aug", revenue: 11_000, profit: 3800 },
  { month: "Sep", revenue: 18_500, profit: 7100 },
  { month: "Oct", revenue: 16_800, profit: 5400 },
  { month: "Nov", revenue: 21_200, profit: 8800 },
];

const SOURCES = [
  { label: "Direct", value: 320 },
  { label: "Search", value: 280 },
  { label: "Referral", value: 190 },
  { label: "Social", value: 140 },
];

const GOALS = [
  { label: "Sign-ups", value: 420, maxValue: 500 },
  { label: "Upgrades", value: 84, maxValue: 120 },
  { label: "Reviews", value: 31, maxValue: 40 },
];

const FUNNEL = [
  { label: "Visitors", value: 12_000 },
  { label: "Sign-ups", value: 4800 },
  { label: "Activated", value: 2100 },
  { label: "Paying", value: 840 },
];

const DAILY = Array.from({ length: 24 }, (_, day) => ({
  day: day + 1,
  value: Math.round(4200 + 40 * day + Math.sin(day * 0.7) * 500),
}));

const legendOf = (rows: ReadonlyArray<{ label: string; value: number }>) =>
  rows.map((row, index) => ({
    label: row.label,
    value: row.value,
    color: SERIES_COLORS[index] ?? "var(--chart-1)",
  }));

/** bklit's charts on the design system's tokens, each with its table view. */
export function ChartsSection() {
  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Readers"
        description="Monthly readers, last six months."
        columns={[
          { key: "date", label: "Month" },
          { key: "readers", label: "Readers" },
        ]}
        rows={READERS}
      >
        <LineChart data={READERS}>
          <Grid horizontal />
          <Line dataKey="readers" />
          <XAxis />
          <ChartTooltip
            rows={(point) => [
              {
                color: "var(--chart-1)",
                label: "Readers",
                value: readChartNumber(point, "readers"),
              },
            ]}
          />
        </LineChart>
      </ChartFrame>
      <ChartFrame
        title="Sign-ups"
        description="New accounts per month."
        columns={[
          { key: "date", label: "Month" },
          { key: "signups", label: "Sign-ups" },
        ]}
        rows={SIGNUPS}
      >
        <AreaChart data={SIGNUPS}>
          <Grid horizontal />
          <Area dataKey="signups" fill="var(--chart-1)" stroke="var(--chart-1)" />
          <XAxis />
          <ChartTooltip
            rows={(point) => [
              {
                color: "var(--chart-1)",
                label: "Sign-ups",
                value: readChartNumber(point, "signups"),
              },
            ]}
          />
        </AreaChart>
      </ChartFrame>
      <ChartFrame
        title="Revenue and profit"
        description="In US dollars, per month."
        columns={[
          { key: "month", label: "Month" },
          { key: "revenue", label: "Revenue" },
          { key: "profit", label: "Profit" },
        ]}
        rows={REVENUE}
      >
        <div className="flex flex-col gap-3">
          <BarChart data={REVENUE} xDataKey="month">
            <Grid horizontal />
            <Bar dataKey="revenue" fill="var(--chart-1)" lineCap="round" />
            <Bar dataKey="profit" fill="var(--chart-2)" lineCap="round" />
            <BarXAxis />
            <ChartTooltip
              rows={(point) => [
                {
                  color: "var(--chart-1)",
                  label: "Revenue",
                  value: readChartNumber(point, "revenue"),
                },
                {
                  color: "var(--chart-2)",
                  label: "Profit",
                  value: readChartNumber(point, "profit"),
                },
              ]}
            />
          </BarChart>
          <ChartLegend
            items={[
              { label: "Revenue", value: 0, color: "var(--chart-1)" },
              { label: "Profit", value: 0, color: "var(--chart-2)" },
            ]}
            showValue={false}
          />
        </div>
      </ChartFrame>
      <ChartFrame
        title="Traffic sources"
        description="Visits by where they came from."
        columns={[
          { key: "label", label: "Source" },
          { key: "value", label: "Visits" },
        ]}
        rows={SOURCES}
      >
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <PieChart data={SOURCES} size={220} innerRadius={64} padAngle={0.02} cornerRadius={4}>
            {SOURCES.map((source, index) => (
              <PieSlice index={index} key={source.label} />
            ))}
            <PieCenter defaultLabel="Visits" />
          </PieChart>
          <ChartLegend items={legendOf(SOURCES)} />
        </div>
      </ChartFrame>
      <ChartFrame
        title="Quarter goals"
        description="Progress toward each goal this quarter."
        columns={[
          { key: "label", label: "Goal" },
          { key: "value", label: "Done" },
          { key: "maxValue", label: "Target" },
        ]}
        rows={GOALS}
      >
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <RingChart data={GOALS} size={220} strokeWidth={14}>
            {GOALS.map((goal, index) => (
              <Ring index={index} key={goal.label} />
            ))}
            <RingCenter defaultLabel="Done" />
          </RingChart>
          <ChartLegend
            items={GOALS.map((goal, index) => ({
              ...goal,
              color: SERIES_COLORS[index] ?? "var(--chart-1)",
            }))}
            showProgress
          />
        </div>
      </ChartFrame>
      <ChartFrame
        title="Activation"
        description="From a first visit to a paid plan."
        columns={[
          { key: "label", label: "Step" },
          { key: "value", label: "People" },
        ]}
        rows={FUNNEL}
      >
        <FunnelChart data={FUNNEL} />
      </ChartFrame>
      <ChartFrame
        title="Daily active readers"
        description="Sparklines: a trend beside a number, without axes."
        columns={[
          { key: "day", label: "Day" },
          { key: "value", label: "Readers" },
        ]}
        rows={DAILY}
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <LineSparkline data={DAILY} dataKey="value" height={48} endDot />
          <AreaSparkline data={DAILY} dataKey="value" height={48} />
          <BarSparkline data={DAILY} dataKey="value" height={48} />
        </div>
      </ChartFrame>
    </div>
  );
}
