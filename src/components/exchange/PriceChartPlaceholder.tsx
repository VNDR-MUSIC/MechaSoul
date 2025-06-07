
"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip as RechartsTooltip, Legend as RechartsLegend, Label } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

const mockChartData = [
  { date: 'Jan 01', price: 150.75, volume: 1200 },
  { date: 'Jan 02', price: 152.30, volume: 1500 },
  { date: 'Jan 03', price: 148.90, volume: 1100 },
  { date: 'Jan 04', price: 155.60, volume: 1800 },
  { date: 'Jan 05', price: 153.20, volume: 1600 },
  { date: 'Jan 06', price: 158.00, volume: 2000 },
  { date: 'Jan 07', price: 160.50, volume: 2200 },
  { date: 'Jan 08', price: 157.80, volume: 1900 },
  { date: 'Jan 09', price: 162.10, volume: 2500 },
  { date: 'Jan 10', price: 165.00, volume: 2800 },
  { date: 'Jan 11', price: 163.50, volume: 2400 },
  { date: 'Jan 12', price: 166.80, volume: 3000 },
  { date: 'Jan 13', price: 168.20, volume: 2700 },
  { date: 'Jan 14', price: 170.00, volume: 3200 },
  { date: 'Jan 15', price: 169.50, volume: 3100 },
];

const chartConfig = {
  price: {
    label: "Price (VSD)",
    color: "hsl(var(--chart-1))",
  },
  volume: {
    label: "Volume",
    color: "hsl(var(--chart-2))",
  }
} satisfies ChartConfig;

export function PriceChartPlaceholder() {
  return (
    <Card className="h-[400px] bg-card/70 backdrop-blur-md flex flex-col">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-lg font-semibold text-foreground/90">Price Chart (MECHA/VSD)</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow p-0 pl-2 pr-4 pb-2">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <LineChart
            accessibilityLayer
            data={mockChartData}
            margin={{
              top: 5,
              right: 10,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 6)}
              className="text-xs"
            />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `$${value.toFixed(2)}`}
              className="text-xs"
              domain={['dataMin - 5', 'dataMax + 5']}
            >
            </YAxis>
             <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
              className="text-xs"
            />
            <ChartTooltip
              cursor={true}
              content={<ChartTooltipContent indicator="line" />}
            />
            <RechartsLegend content={<ChartLegendContent />} />
            <Line
              yAxisId="left"
              dataKey="price"
              type="monotone"
              stroke="var(--color-price)"
              strokeWidth={2}
              dot={false}
              name="Price"
            />
            <Line
              yAxisId="right"
              dataKey="volume"
              type="monotone"
              stroke="var(--color-volume)"
              strokeWidth={1}
              strokeDasharray="3 3"
              dot={false}
              name="Volume"
              opacity={0.5}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

