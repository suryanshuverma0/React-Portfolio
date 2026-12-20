import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { AlertTriangle, CircleCheck, CirclePause } from "lucide-react";

import { Panel, Legend } from "../charts/ChartKit";
import { AXIS_TICK, GRID, formatDay } from "../charts/chartTokens";
import { PROVIDERS, usd } from "./chatbotMeta";

function Meter({ label, used, limit, format = (v) => v, unlimitedText = "No limit set" }) {
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  const tone = pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-primary";

  return (
    <div className="card">
      <p className="text-small">{label}</p>
      <p className="text-heading mt-2 tabular-nums">
        {format(used)}
        {limit > 0 && <span className="text-small font-normal"> / {format(limit)}</span>}
      </p>
      {limit > 0 ? (
        <div className="mt-3 h-2 rounded-full bg-surface overflow-hidden" aria-label={`${Math.round(pct)}% used`}>
          <div className={`h-full ${tone} transition-all`} style={{ width: `${pct}%` }} />
        </div>
      ) : (
        <p className="text-small mt-3">{unlimitedText}</p>
      )}
    </div>
  );
}

function DayTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const rows = [
    ["Messages", d.messages, "var(--color-chart-1)"],
    ["Spend", usd(d.costUsd), "var(--color-chart-2)"],
    ["Blocked", d.blocked, "var(--color-chart-3)"],
    ["Errors", d.errors, "var(--color-muted)"],
  ];
  return (
    <div className="rounded-xl border border-border bg-[var(--color-card)] px-3 py-2 shadow-lg text-xs space-y-1">
      <p className="font-medium">{formatDay(label)}</p>
      {rows.map(([name, value, color]) => (
        <p key={name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-muted">{name}</span>
          <span className="ml-auto pl-3 tabular-nums font-medium">{value}</span>
        </p>
      ))}
    </div>
  );
}

function ChatbotOverview({ usage, config }) {
  if (!usage) return null;

  const { status, totals, limits, series, lastError } = usage;
  const active = PROVIDERS[config.provider];
  const messages30 = series.reduce((sum, d) => sum + d.messages, 0);
  const cost30 = series.reduce((sum, d) => sum + d.costUsd, 0);
  const blocked30 = series.reduce((sum, d) => sum + d.blocked, 0);

  return (
    <div className="space-y-6">
      <div className={`card flex items-start gap-4 ${status.active ? "" : "border-amber-500/40"}`}>
        {status.active ? (
          <CircleCheck className="text-green-500 shrink-0" size={24} />
        ) : (
          <CirclePause className="text-amber-500 shrink-0" size={24} />
        )}
        <div>
          <h2 className="text-title">{status.active ? "Chatbot is live" : "Chatbot is paused"}</h2>
          <p className="text-small mt-1">
            {status.active
              ? `Answering visitors with ${active.label} (${config.providers[config.provider].model}).`
              : status.label}
          </p>
        </div>
      </div>

      {lastError && (
        <div className="card flex items-start gap-4 border-red-500/40">
          <AlertTriangle className="text-red-500 shrink-0" size={22} />
          <div className="min-w-0">
            <h3 className="text-label">Last provider error · {PROVIDERS[lastError.provider]?.label || lastError.provider}</h3>
            <p className="text-small mt-1 break-words">{lastError.message}</p>
            <p className="text-small mt-1">{new Date(lastError.at).toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Meter label="Spent this month" used={totals.monthCost} limit={limits.monthlyBudgetUsd} format={usd} unlimitedText="No monthly budget, so nothing stops spending" />
        <Meter label="Spent today" used={totals.todayCost} limit={limits.dailyBudgetUsd} format={usd} unlimitedText="No daily budget" />
        <Meter label="Messages today" used={totals.todayMessages} limit={limits.dailyMessageCap} unlimitedText="No daily message cap" />
        <div className="card">
          <p className="text-small">Messages this month</p>
          <p className="text-heading mt-2 tabular-nums">{totals.monthMessages}</p>
          <p className="text-small mt-3">
            {totals.monthMessages ? `≈ ${usd(totals.monthCost / totals.monthMessages)} per message` : "No messages yet"}
          </p>
        </div>
      </div>

      <Panel
        title="Last 30 days"
        subtitle="Days run on UTC: daily limits reset at 05:45 Nepal time."
        right={
          <Legend
            items={[
              { label: "Messages", color: "var(--color-chart-1)", value: messages30 },
              { label: "Spend", color: "var(--color-chart-2)", value: usd(cost30) },
              { label: "Blocked", color: "var(--color-chart-3)", value: blocked30 },
            ]}
          />
        }
      >
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="day" tick={AXIS_TICK} tickFormatter={formatDay} minTickGap={24} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <Tooltip content={<DayTooltip />} cursor={{ fill: "var(--color-surface)" }} />
              <Bar dataKey="messages" name="Messages" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="blocked" name="Blocked" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-small mt-3">
          Hover a day to see its spend. &quot;Blocked&quot; counts requests turned away by a rate limit, cap or budget.
        </p>
      </Panel>
    </div>
  );
}

export default ChatbotOverview;
