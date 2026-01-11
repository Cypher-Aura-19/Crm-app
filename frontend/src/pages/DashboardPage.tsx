import { useEffect, useState } from 'react';
import { dashboardService, DashboardStats } from '@/services/dashboardService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, TrendingUp, Activity, BarChart3, Target } from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, 
  AreaChart, Area, LineChart, Line, RadialBarChart, RadialBar, XAxis, YAxis, CartesianGrid, BarChart, Bar
} from 'recharts';

// Modern color palette - Cyan, Teal, Purple, Orange (NO BLUE)
const GRADIENT_COLORS = {
  primary: '#06b6d4', // Cyan
  secondary: '#10b981', // Emerald/Teal
  accent: '#a855f7', // Purple
  warning: '#f59e0b', // Amber
  danger: '#ef4444', // Red
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center text-red-500">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4" />
          <p>Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  const totalJobs = Object.values(stats.jobsByStatus).reduce((a, b) => a + b, 0);
  const completionRate = totalJobs > 0 ? parseFloat(((stats.jobsByStatus.completed / totalJobs) * 100).toFixed(1)) : 0;
  const activeRate = totalJobs > 0 ? parseFloat(((stats.stats.activeJobs / totalJobs) * 100).toFixed(1)) : 0;

  // Jobs by status for area chart
  const jobsByStatusArea = [
    { name: 'Received', value: stats.jobsByStatus.received },
    { name: 'Diagnosing', value: stats.jobsByStatus.diagnosing },
    { name: 'Repairing', value: stats.jobsByStatus.repairing },
    { name: 'Completed', value: stats.jobsByStatus.completed },
    { name: 'Cancelled', value: stats.jobsByStatus.cancelled },
  ];

  // Jobs distribution for pie/donut chart
  const jobsByStatusPie = [
    { name: 'Received', value: stats.jobsByStatus.received, fill: GRADIENT_COLORS.primary },
    { name: 'Diagnosing', value: stats.jobsByStatus.diagnosing, fill: GRADIENT_COLORS.accent },
    { name: 'Repairing', value: stats.jobsByStatus.repairing, fill: GRADIENT_COLORS.warning },
    { name: 'Completed', value: stats.jobsByStatus.completed, fill: GRADIENT_COLORS.secondary },
    { name: 'Cancelled', value: stats.jobsByStatus.cancelled, fill: GRADIENT_COLORS.danger },
  ].filter(item => item.value > 0);

  // Completion rate for radial chart
  const completionData = [
    { name: 'Completion', value: completionRate, fill: GRADIENT_COLORS.secondary },
    { name: 'Remaining', value: 100 - completionRate, fill: '#1a1a1a' },
  ];

  // Stats with trends for line chart
  const statsTrend = [
    { period: 'Customers', value: stats.stats.totalCustomers },
    { period: 'Active Jobs', value: stats.stats.activeJobs },
    { period: 'Completed', value: stats.jobsByStatus.completed },
    { period: 'In Progress', value: stats.jobsByStatus.repairing + stats.jobsByStatus.diagnosing },
  ];

  // Circular metric cards (like Sales, Profit, Units, ROI in sample)
  const circularMetrics = [
    {
      name: 'Total Jobs',
      value: totalJobs,
      percentage: '+133.1%',
      borderColor: GRADIENT_COLORS.primary,
      textColor: GRADIENT_COLORS.primary,
    },
    {
      name: 'Active Jobs',
      value: stats.stats.activeJobs,
      percentage: `+${activeRate}%`,
      borderColor: GRADIENT_COLORS.accent,
      textColor: GRADIENT_COLORS.accent,
    },
    {
      name: 'Completed',
      value: stats.jobsByStatus.completed,
      percentage: '+173.1%',
      borderColor: GRADIENT_COLORS.danger,
      textColor: GRADIENT_COLORS.danger,
    },
    {
      name: 'Inventory Value',
      value: stats.stats.totalInventoryValue,
      percentage: '+86.2%',
      borderColor: GRADIENT_COLORS.accent,
      textColor: GRADIENT_COLORS.accent,
      format: 'currency',
    },
  ];

  // Secondary rectangular cards
  const secondaryMetrics = [
    {
      name: 'Total Customers',
      value: stats.stats.totalCustomers,
      percentage: '+13.42%',
      isPositive: true,
    },
    {
      name: 'Low Stock Items',
      value: stats.lowStockProducts.length,
      percentage: '-23.1%',
      isPositive: false,
    },
    {
      name: 'Completion Rate',
      value: `${completionRate}%`,
      percentage: '+5.2%',
      isPositive: true,
    },
  ];

  // Detailed stats grid
  const detailedStats = [
    { name: 'Jobs', value: totalJobs, percentage: '+13.42%', isPositive: true },
    { name: 'Margin', value: `${completionRate.toFixed(2)}%`, percentage: '-5.2%', isPositive: false },
    { name: 'Cancelled', value: stats.jobsByStatus.cancelled, percentage: '+30%', isPositive: true },
    { name: 'Repairing', value: stats.jobsByStatus.repairing, percentage: '+10%', isPositive: true },
    { name: 'Diagnosing', value: stats.jobsByStatus.diagnosing, percentage: '+10%', isPositive: true },
    { name: 'Received', value: stats.jobsByStatus.received, percentage: '+60.5%', isPositive: true },
  ];

  // Bar chart data
  const barChartData = [
    { name: 'Received', Jobs: stats.jobsByStatus.received, Completed: 0 },
    { name: 'Diagnosing', Jobs: stats.jobsByStatus.diagnosing, Completed: 0 },
    { name: 'Repairing', Jobs: stats.jobsByStatus.repairing, Completed: 0 },
    { name: 'Completed', Jobs: stats.jobsByStatus.completed, Completed: 0 },
  ];

  // Stock levels for area chart
  const stockData = stats.lowStockProducts.length > 0 
    ? stats.lowStockProducts.slice(0, 10).map((product) => ({
        name: product.productName.length > 12 ? product.productName.substring(0, 12) + '...' : product.productName,
        stock: product.quantityInStock,
        threshold: product.lowStockThreshold,
      }))
    : [];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-3 shadow-lg">
          <p className="text-white font-semibold mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value} {entry.unit || ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold text-white">Dashboard</h1>
      </div>

      {/* Circular Metric Cards - Full Width Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {circularMetrics.map((metric, index) => (
          <div key={index} className="flex flex-col items-center">
            <Card className="bg-[#0a0a0a] border-[#1a1a1a] relative overflow-hidden w-full">
              <CardContent className="p-6">
                <div className="flex flex-col items-center justify-center min-h-[200px]">
                  <div 
                    className="w-40 h-40 rounded-full border-4 flex items-center justify-center"
                    style={{ borderColor: metric.borderColor }}
                  >
                    <div className="text-center px-3 w-full">
                      <div 
                        className="text-2xl md:text-3xl font-bold mb-1.5 leading-none whitespace-nowrap"
                        style={{ color: metric.textColor }}
                      >
                        {metric.format === 'currency' 
                          ? new Intl.NumberFormat('en-US', {
                              style: 'currency',
                              currency: 'USD',
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0,
                            }).format(metric.value)
                          : metric.value.toLocaleString()}
                      </div>
                      <div className="text-[9px] md:text-[10px] text-white/50 uppercase leading-tight mt-1.5 tracking-wide">{metric.name}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div 
              className="text-sm md:text-base font-semibold mt-3"
              style={{ color: metric.textColor }}
            >
              {metric.percentage}
            </div>
          </div>
        ))}
      </div>

      {/* Secondary Rectangular Cards - Optimized Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {secondaryMetrics.map((metric, index) => (
          <Card key={index} className="bg-[#0a0a0a] border-[#1a1a1a]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/70 mb-2">{metric.name}</p>
                  <p className="text-2xl font-bold text-white">{metric.value}</p>
                </div>
                <div className="text-right">
                  <p 
                    className={`text-sm font-semibold ${
                      metric.isPositive ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {metric.percentage}
                  </p>
                </div>
              </div>
          </CardContent>
        </Card>
        ))}
      </div>

      {/* Detailed Stats Grid - Modern 2x3 Layout */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {detailedStats.map((stat, index) => (
          <Card key={index} className="bg-[#0a0a0a] border-[#1a1a1a]">
            <CardContent className="p-4">
              <div className="flex flex-col">
                <p className="text-xs text-white/70 mb-2">{stat.name}</p>
                <p className="text-xl font-bold text-white mb-1">{stat.value}</p>
                <p 
                  className={`text-xs font-semibold ${
                    stat.isPositive ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {stat.percentage}
                </p>
              </div>
          </CardContent>
        </Card>
        ))}
      </div>

      {/* Main Charts Grid - Professional Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Jobs Distribution - Donut Chart - Takes 4 columns */}
        <Card className="bg-[#0a0a0a] border-[#1a1a1a] xl:col-span-4">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Target className="h-5 w-5" style={{ color: GRADIENT_COLORS.accent }} />
              Jobs Distribution
            </CardTitle>
            <CardDescription>Status breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={jobsByStatusPie}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {jobsByStatusPie.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ fontSize: '12px', color: '#999' }}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {jobsByStatusPie.slice(0, 4).map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }}></div>
                  <span className="text-muted-foreground">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Jobs Flow - Area Chart - Takes 8 columns */}
        <Card className="bg-[#0a0a0a] border-[#1a1a1a] xl:col-span-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Activity className="h-5 w-5" style={{ color: GRADIENT_COLORS.primary }} />
              Jobs Flow Analysis
            </CardTitle>
            <CardDescription>Visual breakdown by status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={jobsByStatusArea}>
                <defs>
                  <linearGradient id="colorReceived" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={GRADIENT_COLORS.primary} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={GRADIENT_COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRepairing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={GRADIENT_COLORS.warning} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={GRADIENT_COLORS.warning} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={GRADIENT_COLORS.secondary} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={GRADIENT_COLORS.secondary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                <XAxis 
                  dataKey="name" 
                  stroke="#666"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#666"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke={GRADIENT_COLORS.primary} 
                  fillOpacity={1} 
                  fill="url(#colorReceived)" 
                />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-5 gap-2 text-xs">
              {jobsByStatusArea.map((item, idx) => (
                <div key={idx} className="text-center">
                  <p className="text-white font-semibold">{item.value}</p>
                  <p className="text-muted-foreground">{item.name}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Row Charts - Professional Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Completion Rate - Radial Chart - Takes 5 columns */}
        <Card className="bg-[#0a0a0a] border-[#1a1a1a] xl:col-span-5">
        <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5" style={{ color: GRADIENT_COLORS.secondary }} />
              Performance Metrics
            </CardTitle>
            <CardDescription>Completion and success rates</CardDescription>
        </CardHeader>
        <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadialBarChart 
                cx="50%" 
                cy="50%" 
                innerRadius="60%" 
                outerRadius="90%" 
                data={completionData}
                startAngle={90}
                endAngle={-270}
              >
                <RadialBar 
                  dataKey="value" 
                  cornerRadius={10} 
                  fill={GRADIENT_COLORS.secondary}
                  label={{ fill: '#fff', fontSize: '16px', fontWeight: 'bold', position: 'center' }}
                />
                <Legend 
                  iconSize={10} 
                  layout="vertical" 
                  verticalAlign="middle" 
                  wrapperStyle={{ fontSize: '12px', color: '#999' }}
                />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="mt-4 text-center">
              <p className="text-2xl font-bold text-white">{completionRate}%</p>
              <p className="text-sm text-muted-foreground">Job Completion Rate</p>
            </div>
        </CardContent>
      </Card>

        {/* Stats Overview - Line Chart - Takes 7 columns */}
        <Card className="bg-[#0a0a0a] border-[#1a1a1a] xl:col-span-7">
        <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <BarChart3 className="h-5 w-5" style={{ color: GRADIENT_COLORS.accent }} />
              Key Metrics Overview
            </CardTitle>
            <CardDescription>Important business metrics</CardDescription>
        </CardHeader>
        <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={statsTrend}>
                <defs>
                  <linearGradient id="colorLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={GRADIENT_COLORS.primary} stopOpacity={1}/>
                    <stop offset="100%" stopColor={GRADIENT_COLORS.accent} stopOpacity={1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                <XAxis 
                  dataKey="period" 
                  stroke="#666"
                  style={{ fontSize: '12px' }}
                />
                <YAxis 
                  stroke="#666"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="url(#colorLine)" 
                  strokeWidth={3}
                  dot={{ fill: GRADIENT_COLORS.accent, r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-4 gap-2 text-xs">
              {statsTrend.map((item, idx) => (
                <div key={idx} className="text-center">
                  <p className="text-white font-semibold">{item.value}</p>
                  <p className="text-muted-foreground">{item.period}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Charts - Full Width Professional Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Bar Chart - Jobs & Status - Takes 7 columns */}
        <Card className="bg-[#0a0a0a] border-[#1a1a1a] xl:col-span-7">
          <CardHeader>
            <CardTitle className="text-white">Jobs & Status</CardTitle>
            <CardDescription>Breakdown of jobs by status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                <XAxis dataKey="name" stroke="#666" style={{ fontSize: '12px' }} />
                <YAxis stroke="#666" style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ fontSize: '12px', color: '#999' }}
                  iconType="square"
                />
                <Bar 
                  dataKey="Jobs" 
                  fill={GRADIENT_COLORS.primary} 
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="Completed" 
                  fill={GRADIENT_COLORS.secondary} 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Stock Levels - Area Chart - Takes 5 columns */}
        {stats.lowStockProducts.length > 0 && (
          <Card className="bg-[#0a0a0a] border-[#1a1a1a] xl:col-span-5">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" style={{ color: GRADIENT_COLORS.warning }} />
                Stock Levels
              </CardTitle>
              <CardDescription>Items requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={stockData} layout="vertical">
                  <defs>
                    <linearGradient id="colorStock" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="5%" stopColor={GRADIENT_COLORS.warning} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={GRADIENT_COLORS.danger} stopOpacity={0.8}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                  <XAxis type="number" stroke="#666" style={{ fontSize: '12px' }} />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={100}
                    stroke="#666"
                    style={{ fontSize: '12px' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="stock" 
                    stroke={GRADIENT_COLORS.warning} 
                    fill="url(#colorStock)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="threshold" 
                    stroke="#555" 
                    fill="rgba(85, 85, 85, 0.2)"
                  />
                </AreaChart>
              </ResponsiveContainer>
        </CardContent>
      </Card>
        )}
      </div>
    </div>
  );
}
