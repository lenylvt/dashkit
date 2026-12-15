import { curveMonotoneX } from "d3-shape";
import { useEffect, useState } from "react";

import { Bar } from "@/web/design-system/charts/bar/bar";
import { BarChart } from "@/web/design-system/charts/bar/bar-chart";
import { BarXAxis } from "@/web/design-system/charts/bar/bar-x-axis";
import { Candlestick } from "@/web/design-system/charts/candlestick/candlestick";
import { CandlestickChart } from "@/web/design-system/charts/candlestick/candlestick-chart";
import { ChartFrame } from "@/web/design-system/charts/core/chart-frame";
import { ChartLegend } from "@/web/design-system/charts/core/chart-legend";
import { ComposedChart } from "@/web/design-system/charts/composed/composed-chart";
import { Grid } from "@/web/design-system/charts/axes/grid";
import { Line } from "@/web/design-system/charts/line/line";
import { LineChart } from "@/web/design-system/charts/line/line-chart";
import { LiveLine } from "@/web/design-system/charts/live-line/live-line";
import { LiveLineChart } from "@/web/design-system/charts/live-line/live-line-chart";
import { LiveXAxis } from "@/web/design-system/charts/live-line/live-x-axis";
import { LiveYAxis } from "@/web/design-system/charts/live-line/live-y-axis";
import { ParticleLine } from "@/web/design-system/charts/line/particle-line";
import { ProfitLossLine, profitLossColor } from "@/web/design-system/charts/line/profit-loss-line";
import { SeriesBar } from "@/web/design-system/charts/bar/series-bar";
import { ChartTooltip } from "@/web/design-system/charts/tooltip/chart-tooltip";
import { waterfallData } from "@/web/design-system/charts/bar/waterfall";
import { XAxis } from "@/web/design-system/charts/axes/x-axis";
import { YAxis } from "@/web/design-system/charts/axes/y-axis";

import { readChartNumber } from "./read-chart-number";

const DAY = 86_400_000;
const START = Date.UTC(2026, 9, 1);

const PRICES = Array.from({ length: 20 }, (_, day) => {
  const open = 100 + day * 1.4 + Math.sin(day * 0.9) * 4;
  const close = open + Math.sin(day * 1.7) * 5;
  return {
    date: new Date(START + day * DAY),
    open: Math.round(open),
    close: Math.round(close),
    high: Math.round(Math.max(open, close) + 3 + (day % 3)),
    low: Math.round(Math.min(open, close) - 3 - (day % 2)),
  };
});

const BALANCE = Array.from({ length: 24 }, (_, day) => ({
  date: new Date(START + day * DAY),
  balance: Math.round(Math.sin(day / 3) * 900 + day * 40 - 300),
}));

const VISITORS = Array.from({ length: 28 }, (_, day) => ({
  date: new Date(START + day * DAY),
  visitors: Math.round(1400 + day * 38 + Math.sin((day / 7) * Math.PI * 2) * 180),
}));

const ORDERS = Array.from({ length: 16 }, (_, day) => ({
  date: new Date(START + day * DAY),
  orders: Math.round(120 + Math.sin(day * 0.8) * 30 + day * 3),
  average: Math.round(125 + day * 3),
}));

const PNL = waterfallData([
  { label: "Revenue", value: 420, total: true },
  { label: "Services", value: 130 },
  { label: "Costs", value: -180 },
  { label: "Payroll", value: -140 },
  { label: "Gross", total: true },
  { label: "Tax", value: -35 },
  { label: "Net", total: true },
]);

const LIVE_STEP_MS = 1000;

// A type literal, not the chart's interface: rows are read as records, and only a literal widens to one.
type LivePoint = { time: number; value: number };

/** A price that wanders around 140, the same for a given second. */
function priceAt(time: number): LivePoint {
  return { time, value: 140 + Math.sin(time / 6) * 3 + Math.sin(time * 1.7) * 0.6 };
}

/** A price that drifts every second, seeded from the minute before the page opened. */
function useLivePrice() {
  const [points, setPoints] = useState<Array<LivePoint>>(() => {
    const now = Math.floor(Date.now() / 1000);
    return Array.from({ length: 30 }, (_, step) => priceAt(now - (30 - step)));
  });
  useEffect(() => {
    const timer = setInterval(() => {
      setPoints((previous) => [...previous.slice(-59), priceAt(Math.floor(Date.now() / 1000))]);
    }, LIVE_STEP_MS);
    return () => clearInterval(timer);
  }, []);
  return points;
}

/** Market and money charts: prices, balances, live values and how a total is built. */
export function ChartsFinanceSection() {
  const live = useLivePrice();
  const latest = live.at(-1)?.value ?? 0;
  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Share price"
        description="Open, high, low and close per day."
        columns={[
          { key: "date", label: "Day" },
          { key: "open", label: "Open" },
          { key: "high", label: "High" },
          { key: "low", label: "Low" },
          { key: "close", label: "Close" },
        ]}
        rows={PRICES}
      >
        <CandlestickChart data={PRICES}>
          <Candlestick />
          <ChartTooltip />
          <XAxis />
        </CandlestickChart>
      </ChartFrame>
      <ChartFrame
        title="Live price"
        description="Updated every second."
        columns={[
          { key: "time", label: "Time (s)" },
          { key: "value", label: "Price" },
        ]}
        rows={live}
      >
        <LiveLineChart data={live} margin={{ left: 56 }} value={latest} window={30}>
          <LiveLine dataKey="value" />
          <LiveXAxis />
          <LiveYAxis position="left" />
        </LiveLineChart>
      </ChartFrame>
      <ChartFrame
        title="Balance"
        description="Above zero in the gain colour, below it in the loss colour."
        columns={[
          { key: "date", label: "Day" },
          { key: "balance", label: "Balance" },
        ]}
        rows={BALANCE}
      >
        <LineChart data={BALANCE}>
          <Grid horizontal />
          {/* An invisible line gives the chart its value scale; ProfitLossLine draws over it. */}
          <Line
            dataKey="balance"
            fadeEdges={false}
            showHighlight={false}
            stroke="transparent"
            strokeWidth={0}
          />
          <ProfitLossLine curve={curveMonotoneX} dataKey="balance" />
          <XAxis />
          <ChartTooltip
            rows={(point) => {
              const balance = readChartNumber(point, "balance");
              return [{ color: profitLossColor(balance), label: "Balance", value: balance }];
            }}
          />
        </LineChart>
      </ChartFrame>
      <ChartFrame
        title="Visitors"
        description="A line drawn by particles in WebGL, for one headline chart."
        columns={[
          { key: "date", label: "Day" },
          { key: "visitors", label: "Visitors" },
        ]}
        rows={VISITORS}
      >
        <LineChart data={VISITORS}>
          <Grid horizontal />
          <ParticleLine dataKey="visitors" />
          <XAxis />
          <ChartTooltip
            rows={(point) => [
              {
                color: "var(--chart-1)",
                label: "Visitors",
                value: readChartNumber(point, "visitors"),
              },
            ]}
          />
        </LineChart>
      </ChartFrame>
      <ChartFrame
        title="Orders"
        description="Daily orders as bars, with their trend as a line."
        columns={[
          { key: "date", label: "Day" },
          { key: "orders", label: "Orders" },
          { key: "average", label: "Trend" },
        ]}
        rows={ORDERS}
      >
        <div className="flex flex-col gap-3">
          <ComposedChart data={ORDERS} xDataKey="date">
            <Grid horizontal />
            <SeriesBar dataKey="orders" fill="var(--chart-1)" />
            <Line curve={curveMonotoneX} dataKey="average" stroke="var(--chart-2)" />
            <XAxis />
            <ChartTooltip />
          </ComposedChart>
          <ChartLegend
            showValue={false}
            items={[
              { label: "Orders", value: 0, color: "var(--chart-1)" },
              { label: "Trend", value: 0, color: "var(--chart-2)" },
            ]}
          />
        </div>
      </ChartFrame>
      <ChartFrame
        title="Profit and loss"
        minWidth="wide"
        description="From revenue to net income, in thousands of dollars."
        columns={[
          { key: "label", label: "Step" },
          { key: "waterfallEnd", label: "Running total" },
        ]}
        rows={PNL}
      >
        <BarChart data={PNL} xDataKey="label">
          <Grid horizontal />
          <Bar
            baseKey="waterfallStart"
            colorKey="waterfallColor"
            dataKey="waterfallEnd"
            lineCap={4}
          />
          <YAxis />
          <BarXAxis />
          <ChartTooltip
            rows={(point) => [
              {
                color: "var(--chart-1)",
                label: "Running total",
                value: readChartNumber(point, "waterfallEnd"),
              },
            ]}
          />
        </BarChart>
      </ChartFrame>
    </div>
  );
}
