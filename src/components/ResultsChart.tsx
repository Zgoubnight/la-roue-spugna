import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
type ChartData = {
  name: string;
  gifts: number;
};
interface ResultsChartProps {
  data: ChartData[];
}
const chartColors = ['#D92525', '#0A5E2C', '#F2C94C'];
export function ResultsChart({ data }: ResultsChartProps) {
  if (!data || data.length === 0) {
    return null;
  }
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-festive-red/20 shadow-lg mt-8">
      <CardHeader>
        <CardTitle className="text-2xl text-festive-green flex items-center gap-2">
          <TrendingUp className="w-6 h-6" />
          Répartition des Cadeaux
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 5,
                right: 10,
                left: -20,
                bottom: 40, // Increased bottom margin for angled labels
              }}
            >
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis 
                dataKey="name" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
                angle={-45} 
                textAnchor="end"
                interval={0} // Ensure all labels are shown
              />
              <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(10, 94, 44, 0.1)' }}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #ddd',
                  borderRadius: '0.5rem',
                }}
              />
              <Bar dataKey="gifts" name="Cadeaux re��us" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}