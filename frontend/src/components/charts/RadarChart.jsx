import {
  RadarChart as RC, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from 'recharts'

/* Props: data ({ GHG, Recyclability, 'Material Risk', Energy, Water }) */
export default function RadarChartComponent({ data = {} }) {
  const chartData = [
    { subject: 'GHG',        value: data.GHG || 0 },
    { subject: 'Recyclab.',  value: data.Recyclability || 0 },
    { subject: 'Mat. Risk',  value: data['Material Risk'] || 0 },
    { subject: 'Energy',     value: data.Energy || 0 },
    { subject: 'Water',      value: data.Water || 0 },
  ]

  return (
    <ResponsiveContainer width="100%" height={260}>
      <RC cx="50%" cy="50%" outerRadius="68%" data={chartData}>
        <PolarGrid stroke="rgba(157,145,103,0.3)" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fontSize: 11, fill: '#442D1C', fontFamily: 'DM Sans' }}
        />
        <PolarRadiusAxis
          domain={[0, 100]}
          tick={{ fontSize: 9, fill: '#9D9167' }}
          tickCount={4}
        />
        <Radar
          dataKey="value"
          stroke="#84592B"
          fill="#84592B"
          fillOpacity={0.22}
          strokeWidth={2}
        />
        <Tooltip
          contentStyle={{
            borderRadius: 8,
            border: '1px solid rgba(157,145,103,0.3)',
            fontFamily: 'Space Mono',
            fontSize: 11,
            backgroundColor: 'white',
          }}
        />
      </RC>
    </ResponsiveContainer>
  )
}
