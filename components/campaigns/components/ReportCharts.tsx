'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { formatCompact, formatInr } from '@/lib/money'

import { ReportChartCard as ChartCard } from './ReportChartCard'
import { ReportChartTooltip, dayLabel } from './ReportChartTooltip'

export interface DailyPoint {
  date: string
  impressions: number
  clicks: number
  conversions: number
  spendMicros: number
}

interface Totals {
  impressions: number
  clicks: number
  conversions: number
}

interface Props {
  series: DailyPoint[]
  totals: Totals
}

const COLOR = {
  spend: '#C2410C',
  impressions: '#1E40AF',
  clicks: '#0F766E',
  conversions: '#15803D',
  ink: '#37322F',
}

const AXIS_PROPS = {
  stroke: 'rgba(55,50,47,0.4)',
  fontSize: 10,
  tickLine: false,
  axisLine: false,
}

const formatMoneyTip = (v: number): string => formatInr(v)

const MoneyTip = <ReportChartTooltip format={formatMoneyTip} />
const CountTip = <ReportChartTooltip format={formatCompact} />

interface SeriesProps {
  series: DailyPoint[]
}

function SpendChart({ series }: SeriesProps): React.JSX.Element {
  return (
    <ChartCard title="Spend trend" hint="Daily · INR">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={COLOR.spend} stopOpacity={0.28} />
              <stop offset="100%" stopColor={COLOR.spend} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(55,50,47,0.06)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={dayLabel} interval={4} {...AXIS_PROPS} />
          <YAxis
            tickFormatter={v => formatInr(Number(v), { compact: true })}
            width={56}
            {...AXIS_PROPS}
          />
          <Tooltip
            content={MoneyTip}
            cursor={{ stroke: 'rgba(55,50,47,0.18)', strokeDasharray: 3 }}
          />
          <Area
            type="monotone"
            dataKey="spendMicros"
            name="Spend"
            stroke={COLOR.spend}
            strokeWidth={1.75}
            fill="url(#spendFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

function ImpressionsClicksChart({ series }: SeriesProps): React.JSX.Element {
  return (
    <ChartCard title="Impressions vs Clicks" hint="Daily">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(55,50,47,0.06)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={dayLabel} interval={4} {...AXIS_PROPS} />
          <YAxis tickFormatter={v => formatCompact(Number(v))} width={40} {...AXIS_PROPS} />
          <Tooltip
            content={CountTip}
            cursor={{ stroke: 'rgba(55,50,47,0.18)', strokeDasharray: 3 }}
          />
          <Line
            type="monotone"
            dataKey="impressions"
            name="Impressions"
            stroke={COLOR.impressions}
            strokeWidth={1.75}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="clicks"
            name="Clicks"
            stroke={COLOR.clicks}
            strokeWidth={1.75}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

function ConversionsChart({ series }: SeriesProps): React.JSX.Element {
  return (
    <ChartCard title="Conversions" hint="Conversions / day">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="rgba(55,50,47,0.06)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={dayLabel} interval={4} {...AXIS_PROPS} />
          <YAxis tickFormatter={v => formatCompact(Number(v))} width={40} {...AXIS_PROPS} />
          <Tooltip content={CountTip} cursor={{ fill: 'rgba(55,50,47,0.04)' }} />
          <Bar
            dataKey="conversions"
            name="Conversions"
            fill={COLOR.conversions}
            radius={[3, 3, 0, 0]}
            maxBarSize={14}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

interface FunnelSlice {
  name: string
  value: number
  color: string
}

interface FunnelProps {
  funnel: FunnelSlice[]
}

function FunnelLegend({ funnel }: FunnelProps): React.JSX.Element {
  return (
    <ul className="flex flex-col gap-1.5 pr-3">
      {funnel.map(f => (
        <li key={f.name} className="flex items-center gap-2 text-[11px] text-[#37322F]">
          <span className="size-1.5 rounded-full" style={{ background: f.color }} />
          <span className="text-muted-foreground">{f.name}</span>
          <span className="ml-auto font-medium tabular-nums">{formatCompact(f.value)}</span>
        </li>
      ))}
    </ul>
  )
}

function FunnelChart({ funnel }: FunnelProps): React.JSX.Element {
  return (
    <ChartCard title="Funnel breakdown" hint="Last 30 days">
      {funnel.length === 0 ? (
        <div className="text-muted-foreground flex h-[220px] items-center justify-center text-[11px]">
          No funnel data yet.
        </div>
      ) : (
        <div className="grid grid-cols-[1fr_1fr] items-center">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={funnel}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={2}
                stroke="white"
                strokeWidth={2}
              >
                {funnel.map(f => (
                  <Cell key={f.name} fill={f.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <FunnelLegend funnel={funnel} />
        </div>
      )}
    </ChartCard>
  )
}

export function ReportCharts({ series, totals }: Props): React.JSX.Element {
  const funnel = [
    { name: 'Impressions', value: totals.impressions, color: COLOR.impressions },
    { name: 'Clicks', value: totals.clicks, color: COLOR.clicks },
    { name: 'Conversions', value: totals.conversions, color: COLOR.conversions },
  ].filter(f => f.value > 0)

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <SpendChart series={series} />

      <ImpressionsClicksChart series={series} />

      <ConversionsChart series={series} />

      <FunnelChart funnel={funnel} />
    </div>
  )
}
