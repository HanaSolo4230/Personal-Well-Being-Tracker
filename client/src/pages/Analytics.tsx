import * as React from "react";
import { format, subDays } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { useRecords } from "@/hooks/use-records";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, TrendingUp, Calendar as CalendarIcon } from "lucide-react";

export default function Analytics() {
  // Fetch last 30 days by default
  const endDate = new Date();
  const startDate = subDays(endDate, 30);
  
  const { data: records, isLoading } = useRecords({
    startDate: format(startDate, "yyyy-MM-dd"),
    endDate: format(endDate, "yyyy-MM-dd")
  });

  // Prepare data for charts - sort chronologically
  const chartData = React.useMemo(() => {
    if (!records) return [];
    return [...records]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(r => ({
        ...r,
        displayDate: format(new Date(r.date), "MMM d"),
      }));
  }, [records]);

  if (isLoading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center text-muted-foreground space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary/50" />
        <p className="font-medium">Crunching your data...</p>
      </div>
    );
  }

  if (!records || records.length === 0) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-display font-bold">Analytics</h1>
        <Card className="rounded-2xl border-dashed bg-card/50 text-center py-20">
          <TrendingUp className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-semibold text-foreground">Not enough data</h3>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
            Start tracking your daily metrics on the Daily Record page to see your insights and trends here.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      <div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-2 flex items-center gap-2">
          <CalendarIcon className="w-4 h-4" /> 
          Last 30 Days Trends
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Core Metrics Line Chart */}
        <Card className="rounded-2xl border-border/50 shadow-md lg:col-span-2">
          <CardHeader>
            <CardTitle>Mood & Coping Trends</CardTitle>
            <CardDescription>Observe how your overall mood correlates with your ability to cope.</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="displayDate" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
                  dy={10}
                />
                <YAxis 
                  domain={[0, 10]} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: 'hsl(var(--foreground))', marginBottom: '8px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Line 
                  type="monotone" 
                  name="Overall Mood"
                  dataKey="mood" 
                  stroke="hsl(var(--chart-1))" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <Line 
                  type="monotone" 
                  name="Coping Ability"
                  dataKey="coping" 
                  stroke="hsl(var(--chart-2))" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sleep vs Quality Bar Chart */}
        <Card className="rounded-2xl border-border/50 shadow-md">
          <CardHeader>
            <CardTitle>Sleep Analysis</CardTitle>
            <CardDescription>Hours slept vs. Quality of sleep</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis yAxisId="left" orientation="left" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ borderRadius: '12px' }} />
                <Legend iconType="circle" />
                <Bar yAxisId="left" name="Hours Slept" dataKey="sleepHours" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" name="Sleep Quality" dataKey="sleepQuality" stroke="hsl(var(--chart-4))" strokeWidth={3} dot={false} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Exercise Activity */}
        <Card className="rounded-2xl border-border/50 shadow-md">
          <CardHeader>
            <CardTitle>Exercise Activity</CardTitle>
            <CardDescription>Minutes of exercise per day</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ borderRadius: '12px' }} />
                <Bar name="Exercise (mins)" dataKey="exerciseMins" fill="hsl(var(--chart-5))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
