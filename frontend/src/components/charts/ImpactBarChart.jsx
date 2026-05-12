import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Cell,
} from 'recharts'

const Tip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-olive/30 rounded-[8px] px-3 py-2 shadow-card text-xs">
      <p className="text-olive mb-0.5">{payload[0].payload.name}</p>
      <p className="font-mono font-bold text-cocoa">{payload[0].value.toFixed(1)} / 100</p>
    </div>
  )
}

/* Props: data ([{ name: string, value: number }]) */
export default function ImpactBarChart({ data = [] }) {
  if (!data.length) return <p className="text-xs text-olive italic py-4">No data</p>
  const height = Math.max(160, data.length * 42)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ left: 4, right: 36, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(157,145,103,0.2)" horizontal={false} />
        <XAxis
          type="number"
          domain={[0, 100]}
          tick={{ fontSize: 10, fill: '#9D9167', fontFamily: 'Space Mono' }}
        />
        <YAxis
          dataKey="name"
          type="category"
          width={86}
          tick={{ fontSize: 11, fill: '#442D1C' }}
        />
        <Tooltip content={<Tip />} />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={26}>
          {data.map((_, i) => (
            <Cell key={i} fill={i % 2 === 0 ? '#84592B' : '#9D9167'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
