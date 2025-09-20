import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";

const data = [
  { name: "Mon", production: 80 },
  { name: "Tue", production: 120 },
  { name: "Wed", production: 95 },
  { name: "Thu", production: 140 },
  { name: "Fri", production: 110 },
  { name: "Sat", production: 60 },
  { name: "Sun", production: 40 },
];

export function ProductionChart() {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
          />
          <YAxis hide />
          <Bar 
            dataKey="production" 
            fill="hsl(var(--primary))" 
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
