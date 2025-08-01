import React, { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Eye,
  Users,
  Heart,
  MessageCircle,
  Share2,
  Clock,
  Play,
  Calendar,
  Globe,
  Award,
  Zap,
  BarChart3,
  Activity,
  Target,
  DollarSign,
  Sparkles,
  Download,
  RefreshCw,
  Search,
  Filter,
  Upload,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react";

// Import our world-class components
import {
  Button,
  Card,
  Input,
  Badge,
  StatCard,
  QuickActionCard,
  ProgressBar,
  EmptyState,
  LoadingSpinner,
  GradientText,
  TabHeader,
} from "./ui/WorldClassComponents";
import YouTubeAnalyticsDashboard from "./YouTubeAnalyticsDashboard";

interface YouTubeStatsWorldClassProps {
  statsData?: string;
  isLoading?: boolean;
  onAnalyzeChannel?: (channelUrl: string) => void;
  onGenerateReport?: () => void;
  youtubeStatsData?: any[];
  isGenerating?: boolean;
}

interface StatsMetric {
  label: string;
  value: string;
  rawValue?: number;
  trend?: number;
  icon: React.ComponentType<any>;
  color: string;
  description?: string;
}

interface GrowthData {
  month: string;
  subscribers: number;
  views: number;
  engagement?: number;
  retention?: number;
  ctr?: number;
}

interface YoutubeStatsEntry {
  id: string;
  timestamp: number;
  userInput: string;
  content: string;
}





const YouTubeStatsWorldClass: React.FC<YouTubeStatsWorldClassProps> = ({
  statsData,
  isLoading = false,
  onAnalyzeChannel,
  onGenerateReport,
  youtubeStatsData = [],
  isGenerating = false,
}) => {
  const [activeView, setActiveView] = useState<"overview" | "analytics" | "videos" | "growth">("overview");
  const [channelUrl, setChannelUrl] = useState("");
  const [timeRange, setTimeRange] = useState("30d");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // --- User Growth Data State ---
  const [userGrowthData, setUserGrowthData] = useState<GrowthData[]>([]);
  const [csvInput, setCsvInput] = useState("");
  const [csvError, setCsvError] = useState("");
  const [generateChart, setGenerateChart] = useState(false);
  const [viewMode, setViewMode] = useState("detailed");
  const [timeComparison, setTimeComparison] = useState("all");

  // Helper function to parse numbers with commas and suffixes (K, M, B)
  const parseNumberWithSuffix = useCallback((str: string): number => {
    if (!str) return 0;

    // Remove asterisks and trim
    const cleanStr = str.replace(/\*/g, "").trim();

    // Handle suffixes (K, M, B)
    if (cleanStr.includes("K") || cleanStr.includes("k")) {
      const num = parseFloat(cleanStr.replace(/[Kk]/g, ""));
      return Math.round(num * 1000);
    }
    if (cleanStr.includes("M") || cleanStr.includes("m")) {
      const num = parseFloat(cleanStr.replace(/[Mm]/g, ""));
      return Math.round(num * 1000000);
    }
    if (cleanStr.includes("B") || cleanStr.includes("b")) {
      const num = parseFloat(cleanStr.replace(/[Bb]/g, ""));
      return Math.round(num * 1000000000);
    }

    // Handle numbers with commas
    return parseInt(cleanStr.replace(/,/g, "")) || 0;
  }, []);



  // Parse stats data or use mock data for demonstration
  const parsedStats = useMemo(() => {
    if (!statsData) {
      return {
        channelName: "Sample Channel",
        totalVideos: "342",
        subscribers: "1.2M",
        totalViews: "45.6M",
        joinedDate: "Mar 15, 2019",
        location: "United States",
        estimatedRevenue: "$8,500",
        avgViewsPerVideo: "133K",
        uploadFrequency: "3 videos/week",
        engagementRate: "8.7%",
        likeToViewRatio: "4.2%",
        commentToViewRatio: "0.8%",
        viralScore: "94/100",
        contentScore: "94/100",
      };
    }

    // Debug logging
    console.log("🔍 YouTube Stats - Raw statsData:", statsData);
    console.log("🔍 YouTube Stats - Data type:", typeof statsData);
    console.log("🔍 YouTube Stats - Data length:", statsData.length);

    // Parse the actual stats data here
    const lines = statsData.split(/\r?\n/);
    const stats: any = {};

    lines.forEach((line) => {
      const cleanLine = line.trim();
      if (!cleanLine) return;

      // Channel Name - multiple patterns
      if (/(?:Channel Name|Name):/i.test(cleanLine)) {
        stats.channelName =
          cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "Unknown Channel";
      }

      // Also try to extract from @handle patterns
      if (cleanLine.includes("@") && !stats.channelName) {
        const handleMatch = cleanLine.match(/@([a-zA-Z0-9_-]+)/);
        if (handleMatch) {
          stats.channelName = handleMatch[1];
        }
      }
      // Videos (robust) - handle both "Videos:" and "Total Videos:"
      if (/(?:Total\s+Videos|All\s+Videos|Videos):/i.test(cleanLine)) {
        const match = cleanLine.match(/(?:Total\s+Videos|All\s+Videos|Videos):\s*([\d,KkMmBb.]+)/i);
        stats.totalVideos = match
          ? match[1].replace(/[,]/g, "")
          : cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "0";
      }
      // Subscribers
      if (/Subscribers?:/i.test(cleanLine)) {
        const match = cleanLine.match(/Subscribers?:\s*([\d,KkMmBb.]+\s*(?:subscribers?)?)/i);
        stats.subscribers = match
          ? match[1].replace(/\s*subscribers?/i, "").trim()
          : cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "0";
      }
      // Views (robust) - handle both "Views:" and "All-time Views:"
      if (/(?:All-time\s+Views|Total\s+Views|Views):/i.test(cleanLine)) {
        const match = cleanLine.match(/(?:All-time\s+Views|Total\s+Views|Views):\s*([\d,KkMmBb.]+)/i);
        stats.totalViews = match
          ? match[1]
          : cleanLine
              .split(":")[1]
              ?.trim()
              .replace(/\*/g, "")
              .split("(")[0]
              ?.trim() || "0";
      }
      // Joined
      if (/Joined YouTube:/i.test(cleanLine)) {
        stats.joinedDate =
          cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "Unknown";
      }
      // Location
      if (/Location:/i.test(cleanLine)) {
        stats.location =
          cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "Unknown";
      }
      // Engagement metrics
      if (/Engagement Rate:/i.test(cleanLine)) {
        stats.engagementRate =
          cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "N/A";
      }
      if (/Like.*Ratio:/i.test(cleanLine)) {
        stats.likeToViewRatio =
          cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "N/A";
      }
      if (/Comment.*Ratio:/i.test(cleanLine)) {
        stats.commentToViewRatio =
          cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "N/A";
      }
      if (/Viral Score:/i.test(cleanLine)) {
        stats.viralScore =
          cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "N/A";
      }
      if (/Content Score:/i.test(cleanLine)) {
        stats.contentScore =
          cleanLine.split(":")[1]?.trim().replace(/\*/g, "") || "N/A";
      }

      // Universal number extraction - look for any line with numbers and keywords
      const numberPatterns = [
        { regex: /(\d+(?:\.\d+)?[KkMmBb]?)\s*(?:subscribers?|subs?)/i, key: 'subscribers' },
        { regex: /(\d+(?:\.\d+)?[KkMmBb]?)\s*(?:views?|total.*views?)/i, key: 'totalViews' },
        { regex: /(\d+(?:\.\d+)?)\s*(?:videos?|total.*videos?)/i, key: 'totalVideos' },
        { regex: /(\d+(?:\.\d+)?)%\s*(?:engagement|engagement.*rate)/i, key: 'engagementRate' },
      ];

      numberPatterns.forEach(pattern => {
        if (!stats[pattern.key]) {
          const match = cleanLine.match(pattern.regex);
          if (match) {
            stats[pattern.key] = pattern.key === 'engagementRate' ? `${match[1]}%` : match[1];
          }
        }
      });
    });

    // Debug what was parsed
    console.log("🔍 YouTube Stats - Parsed stats object:", stats);

    // Add fallback values for missing data
    const finalStats = {
      channelName: stats.channelName || "Unknown Channel",
      totalVideos: stats.totalVideos || "0",
      subscribers: stats.subscribers || "0",
      totalViews: stats.totalViews || "0",
      joinedDate: stats.joinedDate || "Unknown",
      location: stats.location || "Unknown",
      engagementRate: stats.engagementRate || "N/A",
      likeToViewRatio: stats.likeToViewRatio || "N/A",
      commentToViewRatio: stats.commentToViewRatio || "N/A",
      viralScore: stats.viralScore || "N/A",
      contentScore: stats.contentScore || "N/A",
    };

    // Calculate avgViewsPerVideo from parsed stats
    const totalViewsNum = parseNumberWithSuffix(finalStats.totalViews || "0");
    const totalVideosNum = parseNumberWithSuffix(finalStats.totalVideos || "0");
    const avgViewsPerVideo =
      totalVideosNum > 0
        ? Math.round(totalViewsNum / totalVideosNum).toLocaleString()
        : "0";

    // Calculate estimated monthly revenue
    const calculateEstimatedRevenue = () => {
      if (totalViewsNum === 0 || totalVideosNum === 0) return "$0";

      const uploadFreq = stats.uploadFrequency || "2 videos/week";
      const videosPerWeek = parseInt(uploadFreq.match(/\\d+/)?.[0] || "2");
      const videosPerMonth = videosPerWeek * 4.33;

      const avgViewsPerVideoNum = totalViewsNum / totalVideosNum;
      const estimatedMonthlyViews = Math.round(
        avgViewsPerVideoNum * videosPerMonth,
      );

      // CPM rates by region
      const cpmRates: { [key: string]: number } = {
        "United States": 2.5,
        "Canada": 2.2,
        "United Kingdom": 2.8,
        "Australia": 2.4,
        "Germany": 2.1,
        "France": 1.8,
        "Brazil": 0.8,
        "India": 0.5,
        "Unknown": 1.5,
      };

      const cpm = cpmRates[stats.location] || cpmRates["Unknown"];
      const estimatedRevenue = Math.round((estimatedMonthlyViews / 1000) * cpm);

      return `$${estimatedRevenue.toLocaleString()}`;
    };

    const result = {
      ...finalStats,
      avgViewsPerVideo,
      estimatedRevenue: calculateEstimatedRevenue(),
    };

    console.log("🔍 YouTube Stats - Final result:", result);
    return result;
  }, [statsData, parseNumberWithSuffix]);

  // Use real stats for charts if available
  const parsedSubscribers = useMemo(() =>
    parseInt(parsedStats.subscribers.replace(/[^\\d]/g, "")) || 0,
    [parsedStats.subscribers]
  );
  const parsedViews = useMemo(() =>
    parseInt(parsedStats.totalViews.replace(/[^\\d]/g, "")) || 0,
    [parsedStats.totalViews]
  );
  const parsedVideos = useMemo(() =>
    parseInt(parsedStats.totalVideos.replace(/[^\\d]/g, "")) || 0,
    [parsedStats.totalVideos]
  );

  // Use user growth data for chart if present and generated
  const historicalData = useMemo(() => {
    if (generateChart && userGrowthData.length > 0) {
      return userGrowthData.map((row) => ({
        month: row.month,
        subscribers: row.subscribers,
        views: row.views,
        engagement: row.engagement,
        retention: row.retention,
        ctr: row.ctr,
      }));
    }
    // Default growth data for demonstration
    return [
      { month: "Jan", subscribers: 245000, views: 1200000, revenue: 7200 },
      { month: "Feb", subscribers: 251000, views: 1350000, revenue: 7800 },
      { month: "Mar", subscribers: 258000, views: 1280000, revenue: 7400 },
      { month: "Apr", subscribers: 267000, views: 1420000, revenue: 8100 },
      { month: "May", subscribers: 276000, views: 1380000, revenue: 7900 },
      { month: "Jun", subscribers: 284000, views: 1450000, revenue: 8500 },
    ];
  }, [userGrowthData, generateChart]);

  // Performance Metrics: Use real values for available stats
  const performanceData = useMemo(
    () => [
      { name: "Views", value: parsedViews, color: "#3B82F6", available: true },
      {
        name: "Subscribers",
        value: parsedSubscribers,
        color: "#10B981",
        available: true,
      },
      {
        name: "Videos",
        value: parsedVideos,
        color: "#F59E0B",
        available: true,
      },
      {
        name: "Engagement",
        value:
          generateChart &&
          userGrowthData.length > 0 &&
          userGrowthData[0].engagement !== undefined
            ? userGrowthData[0].engagement
            : 0,
        color: "#EF4444",
        available:
          generateChart &&
          userGrowthData.length > 0 &&
          userGrowthData[0].engagement !== undefined,
      },
      {
        name: "Retention",
        value:
          generateChart &&
          userGrowthData.length > 0 &&
          userGrowthData[0].retention !== undefined
            ? userGrowthData[0].retention
            : 0,
        color: "#6366F1",
        available:
          generateChart &&
          userGrowthData.length > 0 &&
          userGrowthData[0].retention !== undefined,
      },
      {
        name: "CTR",
        value:
          generateChart &&
          userGrowthData.length > 0 &&
          userGrowthData[0].ctr !== undefined
            ? userGrowthData[0].ctr
            : 0,
        color: "#F472B6",
        available:
          generateChart &&
          userGrowthData.length > 0 &&
          userGrowthData[0].ctr !== undefined,
      },
    ],
    [
      parsedViews,
      parsedSubscribers,
      parsedVideos,
      generateChart,
      userGrowthData,
    ],
  );



  const audienceData = [
    { name: "18-24", value: 23, color: "var(--brand-primary)" },
    { name: "25-34", value: 38, color: "var(--brand-secondary)" },
    { name: "35-44", value: 24, color: "var(--accent-cyan)" },
    { name: "45-54", value: 12, color: "var(--color-warning)" },
    { name: "55+", value: 3, color: "var(--color-success)" },
  ];

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  // CSV Import Handler
  const handleCsvImport = useCallback(() => {
    setCsvError("");
    try {
      const lines = csvInput.trim().split(/\r?\n/);
      if (lines.length < 2) throw new Error("Not enough data");
      const header = lines[0].split(/,|\t/).map((h) => h.trim().toLowerCase());
      const monthIdx = header.findIndex((h) => h.includes("month"));
      const subIdx = header.findIndex((h) => h.includes("subscribers"));
      const viewsIdx = header.findIndex((h) => h.includes("views"));
      const engagementIdx = header.findIndex((h) => h.includes("engagement"));
      const retentionIdx = header.findIndex((h) => h.includes("retention"));
      const ctrIdx = header.findIndex((h) => h.includes("ctr"));
      if (monthIdx === -1 || subIdx === -1 || viewsIdx === -1)
        throw new Error("Header must include Month, Subscribers, Views");
      const data = lines.slice(1).map((line) => {
        const cols = line.split(/,|\t/);
        return {
          month: cols[monthIdx]?.trim() || "",
          subscribers: parseInt(cols[subIdx]?.replace(/[^\d]/g, "") || "0"),
          views: parseInt(cols[viewsIdx]?.replace(/[^\d]/g, "") || "0"),
          engagement:
            engagementIdx !== -1
              ? parseFloat(cols[engagementIdx]?.replace(/[^\d.]/g, "") || "0")
              : undefined,
          retention:
            retentionIdx !== -1
              ? parseFloat(cols[retentionIdx]?.replace(/[^\d.]/g, "") || "0")
              : undefined,
          ctr:
            ctrIdx !== -1
              ? parseFloat(cols[ctrIdx]?.replace(/[^\d.]/g, "") || "0")
              : undefined,
        };
      });
      setUserGrowthData(data.filter((row) => row.month));
      setGenerateChart(true);
    } catch (e: any) {
      setCsvError(e.message || "Invalid CSV");
    }
  }, [csvInput]);

  // Add Row Handler
  const handleAddRow = useCallback(() => {
    setUserGrowthData([
      ...userGrowthData,
      {
        month: "",
        subscribers: 0,
        views: 0,
        engagement: undefined,
        retention: undefined,
        ctr: undefined,
      },
    ]);
  }, [userGrowthData]);

  // Update Row Handler
  const handleUpdateRow = useCallback((idx: number, key: string, value: string) => {
    setUserGrowthData((prev) =>
      prev.map((row, i) =>
        i === idx
          ? {
              ...row,
              [key]:
                key === "month"
                  ? value
                  : parseInt(value.replace(/[^\d]/g, "") || "0"),
            }
          : row,
      ),
    );
  }, []);

  // Delete Row Handler
  const handleDeleteRow = useCallback((idx: number) => {
    setUserGrowthData((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleAnalyzeChannel = () => {
    if (channelUrl.trim() && onAnalyzeChannel) {
      onAnalyzeChannel(channelUrl.trim());
    }
  };

  // Calculate metrics for display
  const statsMetrics: StatsMetric[] = useMemo(
    () => [
      {
        label: "Subscribers",
        value: parsedStats.subscribers,
        trend: 12.4,
        icon: Users,
        color: "text-blue-400",
        description: "Total channel subscribers",
      },
      {
        label: "Total Views",
        value: parsedStats.totalViews,
        trend: 8.7,
        icon: Eye,
        color: "text-green-400",
        description: "All-time video views",
      },
      {
        label: "Total Videos",
        value: parsedStats.totalVideos,
        trend: 5.2,
        icon: Play,
        color: "text-purple-400",
        description: "Total videos published",
      },
      {
        label: "Avg Views/Video",
        value: parsedStats.avgViewsPerVideo,
        trend: -2.1,
        icon: Target,
        color: "text-yellow-400",
        description: "Average views per video",
      },
      {
        label: "Engagement Rate",
        value: parsedStats.engagementRate,
        trend: 8.7,
        icon: Heart,
        color: "text-red-400",
        description: "Overall engagement percentage",
      },
      {
        label: "Like-to-View Ratio",
        value: parsedStats.likeToViewRatio,
        trend: 4.2,
        icon: Heart,
        color: "text-pink-400",
        description: "Percentage of views that result in likes",
      },
      {
        label: "Viral Score",
        value: parsedStats.viralScore,
        trend: 15.3,
        icon: Zap,
        color: "text-yellow-400",
        description: "Content virality potential score",
      },
      {
        label: "Est. Monthly Revenue",
        value: parsedStats.estimatedRevenue,
        trend: 23.4,
        icon: DollarSign,
        color: "text-emerald-400",
        description: "Estimated monthly earnings",
      },
    ],
    [parsedStats],
  );

  if (isLoading) {
    return (
      <div className="space-y-8">
        <TabHeader
          title="YouTube Channel Stats"
          subtitle="Get comprehensive statistics and metrics for any YouTube channel"
          icon={<BarChart3 />}
          badge="Professional Analytics"
        />
        
        <Card className="min-h-[400px] flex items-center justify-center">
          <div className="text-center space-y-4">
            <LoadingSpinner size="lg" />
            <div className="space-y-2">
              <h3 className="heading-4">Analyzing Channel</h3>
              <p className="body-base">Fetching latest metrics and performance data...</p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!statsData) {
    return (
      <div className="space-y-8">
        <TabHeader
          title="YouTube Channel Stats"
          subtitle="Get comprehensive statistics and metrics for any YouTube channel"
          icon={<BarChart3 />}
          badge="Professional Analytics"
          actions={
            <Button variant="ghost" onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}>
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          }
        />

        {/* Channel Input Section */}
        <Card variant="glow" className="relative overflow-hidden">
          <div className="flex items-center space-x-4 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-br from-red-500 to-red-600 text-white">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <h3 className="heading-4 mb-1">Analyze Any YouTube Channel</h3>
              <p className="body-base">Enter channel URL, handle, or channel name to get started</p>
            </div>
          </div>

          <div className="flex space-x-4">
            <div className="flex-1">
              <Input
                placeholder="e.g., @MrBeast, PewDiePie, or https://youtube.com/@channel"
                value={channelUrl}
                onChange={setChannelUrl}
                icon={<Search className="w-4 h-4" />}
              />
            </div>
            <Button
              variant="primary"
              onClick={handleAnalyzeChannel}
              disabled={!channelUrl.trim()}
              icon={<Zap className="w-4 h-4" />}
            >
              Analyze Channel
            </Button>
          </div>

          {showAdvancedFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 pt-6 border-t border-[var(--border-primary)]"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Time Range
                  </label>
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    className="input-base"
                  >
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 3 months</option>
                    <option value="1y">Last year</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Metrics Focus
                  </label>
                  <select className="input-base">
                    <option value="all">All Metrics</option>
                    <option value="growth">Growth Analysis</option>
                    <option value="engagement">Engagement Focus</option>
                    <option value="revenue">Revenue Insights</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Compare With
                  </label>
                  <select className="input-base">
                    <option value="none">No Comparison</option>
                    <option value="industry">Industry Average</option>
                    <option value="similar">Similar Channels</option>
                    <option value="competitors">Competitors</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <QuickActionCard
            title="Channel Guidelines"
            description="Best practices for YouTube success"
            icon={<Award />}
            color="#10b981"
            onClick={() => {}}
            badge="Free"
          />
          <QuickActionCard
            title="Competitor Analysis"
            description="Compare with similar channels"
            icon={<Target />}
            color="#8b5cf6"
            onClick={() => {}}
            badge="Pro"
          />
          <QuickActionCard
            title="Upload Templates"
            description="Download optimized video templates"
            icon={<Download />}
            color="#06b6d4"
            onClick={() => {}}
          />
        </div>

        {/* Empty State */}
        <EmptyState
          icon={<BarChart3 />}
          title="Ready to Analyze YouTube Channels"
          description="Enter any YouTube channel URL above to get comprehensive analytics, growth insights, and performance metrics."
          actionLabel="Try Sample Analysis"
          onAction={() => setChannelUrl("@MrBeast")}
        />
      </div>
    );
  }

  // When we have stats data, show the full dashboard
  return (
    <div className="space-y-8">
      <TabHeader
        title="YouTube Channel Stats"
        subtitle="Comprehensive analytics for your selected channel"
        icon={<BarChart3 />}
        badge="Live Data"
        actions={
          <div className="flex items-center space-x-3">
            <Button
              variant="primary"
              size="sm"
              onClick={onGenerateReport}
              disabled={youtubeStatsData.length === 0 || isGenerating}
            >
              <BarChart3 className="w-4 h-4" />
              Generate Report
            </Button>
            <Button variant="ghost" size="sm">
              <Upload className="w-4 h-4" />
              Export
            </Button>
            <Button variant="ghost" size="sm">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button variant="secondary" size="sm">
              <ExternalLink className="w-4 h-4" />
              View Channel
            </Button>
          </div>
        }
      />

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-[var(--surface-tertiary)] p-1 rounded-xl">
        {[
          { id: "overview", label: "Overview", icon: Eye },
          { id: "analytics", label: "Analytics", icon: BarChart3 },
          { id: "videos", label: "AI Insights", icon: Sparkles },
          { id: "growth", label: "Growth", icon: TrendingUp },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveView(id as any)}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
              activeView === id
                ? "bg-[var(--brand-primary)] text-white shadow-lg"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-quaternary)]"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Content based on active view */}
      <AnimatePresence mode="wait">
        {activeView === "overview" && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statsMetrics.slice(0, 4).map((metric, index) => (
                <StatCard
                  key={index}
                  title={metric.label}
                  value={metric.value}
                  change={metric.trend ? `${metric.trend > 0 ? "+" : ""}${metric.trend}%` : undefined}
                  changeType={metric.trend && metric.trend > 0 ? "positive" : "negative"}
                  icon={<metric.icon />}
                  description={metric.description}
                />
              ))}
            </div>

            {/* Channel Performance Chart */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="heading-4">Performance Overview</h3>
                  <p className="body-base">Subscriber and view growth over time</p>
                </div>
                <div className="flex space-x-2">
                  <Badge variant="success">+12.4% growth</Badge>
                </div>
              </div>
              
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historicalData}>
                    <defs>
                      <linearGradient id="subscriberGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--brand-primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--brand-primary)" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="viewGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--brand-secondary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--brand-secondary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                    <XAxis dataKey="month" stroke="var(--text-tertiary)" />
                    <YAxis stroke="var(--text-tertiary)" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'var(--surface-secondary)',
                        border: '1px solid var(--border-primary)',
                        borderRadius: '12px',
                        color: 'var(--text-primary)'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="subscribers"
                      stroke="var(--brand-primary)"
                      fillOpacity={1}
                      fill="url(#subscriberGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Audience Demographics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <h3 className="heading-4 mb-6">Audience Demographics</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={audienceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {audienceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {audienceData.map((item) => (
                    <div key={item.name} className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-[var(--text-secondary)]">
                        {item.name}: {item.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <h3 className="heading-4 mb-6">Channel Health Score</h3>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-[var(--text-primary)]">Engagement Rate</span>
                      <span className="text-sm text-[var(--text-secondary)]">4.7%</span>
                    </div>
                    <ProgressBar value={4.7} max={10} color="var(--color-success)" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-[var(--text-primary)]">Upload Consistency</span>
                      <span className="text-sm text-[var(--text-secondary)]">85%</span>
                    </div>
                    <ProgressBar value={85} color="var(--brand-primary)" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-[var(--text-primary)]">Content Quality</span>
                      <span className="text-sm text-[var(--text-secondary)]">92%</span>
                    </div>
                    <ProgressBar value={92} color="var(--brand-secondary)" />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-[var(--text-primary)]">SEO Optimization</span>
                      <span className="text-sm text-[var(--text-secondary)]">78%</span>
                    </div>
                    <ProgressBar value={78} color="var(--color-warning)" />
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}

        {activeView === "videos" && (
          <motion.div
            key="insights"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Channel Engagement Analysis */}
            <Card>
              <div className="flex items-center mb-6">
                <Heart className="w-5 h-5 text-red-400 mr-2" />
                <h3 className="heading-4">Channel Engagement Analysis</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-gradient-to-br from-red-500/10 to-pink-500/10 border border-red-500/20 rounded-xl p-6">
                  <div className="text-red-300 text-sm font-medium mb-2">
                    Like-to-View Ratio
                  </div>
                  <div className="text-[var(--text-primary)] text-3xl font-bold mb-2">
                    {parsedStats.likeToViewRatio}
                  </div>
                  <div className="text-red-200 text-xs mb-3">Top 5 videos average</div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {parsedStats.channelName}'s videos typically receive a high number of likes,
                    often exceeding 5% of the total views, indicating strong viewer satisfaction.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl p-6">
                  <div className="text-blue-300 text-sm font-medium mb-2">
                    Comment-to-View Ratio
                  </div>
                  <div className="text-[var(--text-primary)] text-3xl font-bold mb-2">
                    {parsedStats.commentToViewRatio}
                  </div>
                  <div className="text-blue-200 text-xs mb-3">Audience interaction rate</div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Comments are a significant part of {parsedStats.channelName}'s engagement,
                    with many videos generating hundreds of thousands of comments.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl p-6">
                  <div className="text-yellow-300 text-sm font-medium mb-2">
                    Viral Potential Score
                  </div>
                  <div className="text-[var(--text-primary)] text-3xl font-bold mb-2">
                    {parsedStats.viralScore}
                  </div>
                  <div className="text-yellow-200 text-xs mb-3">Based on top performers</div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {parsedStats.channelName}'s content is designed for virality, with high production value,
                    extreme challenges, and large giveaways.
                  </p>
                </div>
              </div>

              <div className="bg-[var(--surface-tertiary)] rounded-xl p-4">
                <h4 className="text-[var(--text-primary)] font-semibold mb-3 flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Engagement Insights
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-[var(--text-secondary)]">
                      Like-to-view ratio indicates strong audience satisfaction with content quality
                    </span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-[var(--text-secondary)]">
                      Comment engagement suggests active community participation
                    </span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-[var(--text-secondary)]">
                      Viral score based on algorithm performance indicators and trending potential
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* AI Performance Insights */}
            <Card>
              <div className="flex items-center mb-6">
                <Sparkles className="w-5 h-5 text-yellow-400 mr-2" />
                <h3 className="heading-4">AI Performance Insights</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <span className="text-green-300 font-medium">Strong Engagement Velocity</span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-sm">
                      Like-to-view ratio of {parsedStats.likeToViewRatio} typically receives high number of likes,
                      often exceeding 5% of total views, indicating strong viewer satisfaction.
                      35% above niche average, indicating strong content resonance.
                    </p>
                  </div>

                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <Activity className="w-4 h-4 text-blue-400" />
                      <span className="text-blue-300 font-medium">Viral Content Patterns</span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-sm">
                      Top 5 videos show consistent viral indicators - optimize upload timing and
                      thumbnail strategy for maximum reach potential.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <Zap className="w-4 h-4 text-orange-400" />
                      <span className="text-orange-300 font-medium">Engagement Optimization</span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-sm">
                      Comment-to-view ratio suggests opportunity to boost interaction with community
                      posts and CTAs for higher algorithm ranking.
                    </p>
                  </div>

                  <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <Award className="w-4 h-4 text-purple-400" />
                      <span className="text-purple-300 font-medium">Viral Score Achievement</span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-sm">
                      Content score of {parsedStats.viralScore} puts you in top 15%
                      for viral potential in your niche, suggesting very high viral score.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {activeView === "analytics" && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Enhanced Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statsMetrics.map((metric, index) => (
                <StatCard
                  key={index}
                  title={metric.label}
                  value={metric.value}
                  change={metric.trend ? `${metric.trend > 0 ? "+" : ""}${metric.trend}%` : undefined}
                  changeType={metric.trend && metric.trend > 0 ? "positive" : "negative"}
                  icon={<metric.icon />}
                  description={metric.description}
                />
              ))}
            </div>

            {/* CSV Import Section */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="heading-4">Import Custom Analytics Data</h3>
                  <p className="body-base">Upload your own data for advanced analytics visualization</p>
                </div>
                <Badge variant={generateChart ? "success" : "neutral"}>
                  {generateChart ? "Data Loaded" : "No Data"}
                </Badge>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    CSV Data (Month, Subscribers, Views, Engagement%, Retention%, CTR%)
                  </label>
                  <textarea
                    value={csvInput}
                    onChange={(e) => setCsvInput(e.target.value)}
                    placeholder="Month,Subscribers,Views,Engagement,Retention,CTR\nJan,245000,1200000,8.2,68,7.5\nFeb,251000,1350000,8.7,71,7.8"
                    className="input-base h-32 resize-none"
                  />
                  {csvError && (
                    <p className="text-sm text-[var(--color-error)] mt-2">{csvError}</p>
                  )}
                </div>

                <div className="flex items-center space-x-4">
                  <Button onClick={handleCsvImport} disabled={!csvInput.trim()}>
                    <Upload className="w-4 h-4" />
                    Import Data
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setCsvInput("");
                      setCsvError("");
                      setUserGrowthData([]);
                      setGenerateChart(false);
                    }}
                  >
                    Clear Data
                  </Button>
                </div>
              </div>

              {/* Manual Data Entry */}
              {userGrowthData.length > 0 && (
                <div className="mt-8 border-t border-[var(--border-primary)] pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="heading-5">Manual Data Editor</h4>
                    <Button variant="ghost" size="sm" onClick={handleAddRow}>
                      <Plus className="w-4 h-4" />
                      Add Row
                    </Button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[var(--border-primary)]">
                          <th className="text-left py-2 px-3 text-sm font-medium text-[var(--text-secondary)]">Month</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-[var(--text-secondary)]">Subscribers</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-[var(--text-secondary)]">Views</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-[var(--text-secondary)]">Engagement%</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-[var(--text-secondary)]">Retention%</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-[var(--text-secondary)]">CTR%</th>
                          <th className="text-left py-2 px-3 text-sm font-medium text-[var(--text-secondary)]">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userGrowthData.map((row, idx) => (
                          <tr key={idx} className="border-b border-[var(--border-primary)]">
                            <td className="py-2 px-3">
                              <Input
                                value={row.month}
                                onChange={(value) => handleUpdateRow(idx, "month", value)}
                                placeholder="Jan"
                                size="sm"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <Input
                                value={row.subscribers.toString()}
                                onChange={(value) => handleUpdateRow(idx, "subscribers", value)}
                                placeholder="245000"
                                size="sm"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <Input
                                value={row.views.toString()}
                                onChange={(value) => handleUpdateRow(idx, "views", value)}
                                placeholder="1200000"
                                size="sm"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <Input
                                value={row.engagement?.toString() || ""}
                                onChange={(value) => handleUpdateRow(idx, "engagement", value)}
                                placeholder="8.2"
                                size="sm"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <Input
                                value={row.retention?.toString() || ""}
                                onChange={(value) => handleUpdateRow(idx, "retention", value)}
                                placeholder="68"
                                size="sm"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <Input
                                value={row.ctr?.toString() || ""}
                                onChange={(value) => handleUpdateRow(idx, "ctr", value)}
                                placeholder="7.5"
                                size="sm"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteRow(idx)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </Card>

            {/* Performance Radar Chart */}
            {generateChart && userGrowthData.length > 0 && (
              <Card>
                <h3 className="heading-4 mb-6">Performance Analysis</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceData.filter(item => item.available)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                      <XAxis dataKey="name" stroke="var(--text-tertiary)" />
                      <YAxis stroke="var(--text-tertiary)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--surface-secondary)',
                          border: '1px solid var(--border-primary)',
                          borderRadius: '12px',
                          color: 'var(--text-primary)'
                        }}
                      />
                      <Bar dataKey="value" fill="var(--brand-primary)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}

            {/* Audience Demographics */}
            <Card>
              <div className="flex items-center mb-6">
                <Users className="w-5 h-5 text-blue-400 mr-2" />
                <h3 className="heading-4">Audience Demographics & Behavior</h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)] mb-4">Age Distribution</h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={audienceData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {audienceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {audienceData.map((item) => (
                      <div key={item.name} className="flex items-center space-x-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm text-[var(--text-secondary)]">
                          {item.name}: {item.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-[var(--text-primary)] mb-4">Geographic Reach</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--text-secondary)]">United States</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 bg-[var(--surface-tertiary)] rounded-full h-2">
                            <div className="w-16 bg-blue-500 h-2 rounded-full"></div>
                          </div>
                          <span className="text-sm font-medium">42%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--text-secondary)]">India</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 bg-[var(--surface-tertiary)] rounded-full h-2">
                            <div className="w-12 bg-green-500 h-2 rounded-full"></div>
                          </div>
                          <span className="text-sm font-medium">18%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--text-secondary)]">United Kingdom</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 bg-[var(--surface-tertiary)] rounded-full h-2">
                            <div className="w-8 bg-purple-500 h-2 rounded-full"></div>
                          </div>
                          <span className="text-sm font-medium">12%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--text-secondary)]">Other</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 bg-[var(--surface-tertiary)] rounded-full h-2">
                            <div className="w-14 bg-orange-500 h-2 rounded-full"></div>
                          </div>
                          <span className="text-sm font-medium">28%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-[var(--text-primary)] mb-4">Watch Time Patterns</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-[var(--surface-tertiary)] rounded-xl">
                        <div className="text-2xl font-bold text-blue-400 mb-1">4.2min</div>
                        <div className="text-xs text-[var(--text-secondary)]">Avg. Duration</div>
                      </div>
                      <div className="text-center p-4 bg-[var(--surface-tertiary)] rounded-xl">
                        <div className="text-2xl font-bold text-green-400 mb-1">68%</div>
                        <div className="text-xs text-[var(--text-secondary)]">Retention Rate</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Content Performance Breakdown */}
            <Card>
              <div className="flex items-center mb-6">
                <Play className="w-5 h-5 text-purple-400 mr-2" />
                <h3 className="heading-4">Content Performance Breakdown</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-400 mb-2">Top 10%</div>
                    <div className="text-sm text-[var(--text-secondary)] mb-4">Performance Tier</div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Avg CTR:</span>
                        <span className="font-medium">8.2%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Retention:</span>
                        <span className="font-medium">68%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Engagement:</span>
                        <span className="font-medium">High</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-xl">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-400 mb-2">24</div>
                    <div className="text-sm text-[var(--text-secondary)] mb-4">Viral Videos</div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Over 1M views:</span>
                        <span className="font-medium">24</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Over 10M views:</span>
                        <span className="font-medium">8</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Record:</span>
                        <span className="font-medium">50M</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-400 mb-2">85%</div>
                    <div className="text-sm text-[var(--text-secondary)] mb-4">Success Rate</div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Above average:</span>
                        <span className="font-medium">85%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Trending:</span>
                        <span className="font-medium">23%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Consistency:</span>
                        <span className="font-medium">High</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-[var(--surface-tertiary)] rounded-xl">
                <h4 className="font-semibold text-[var(--text-primary)] mb-3">Content Categories Performance</h4>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-[var(--text-secondary)]">Challenges & Stunts</span>
                      <span className="text-sm font-medium text-green-400">Excellent (94%)</span>
                    </div>
                    <ProgressBar value={94} color="var(--color-success)" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-[var(--text-secondary)]">Philanthropy</span>
                      <span className="text-sm font-medium text-blue-400">Great (89%)</span>
                    </div>
                    <ProgressBar value={89} color="var(--brand-primary)" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-[var(--text-secondary)]">Gaming Content</span>
                      <span className="text-sm font-medium text-purple-400">Good (76%)</span>
                    </div>
                    <ProgressBar value={76} color="var(--brand-secondary)" />
                  </div>
                </div>
              </div>
            </Card>

            {/* Advanced Analytics Dashboard */}
            {statsData && (
              <YouTubeAnalyticsDashboard
                channelName={parsedStats.channelName}
                statsData={parsedStats}
                isLoading={isLoading}
              />
            )}
          </motion.div>
        )}

        {activeView === "growth" && (
          <motion.div
            key="growth"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Growth Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <h3 className="heading-4 mb-6">Subscriber Growth</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={historicalData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                      <XAxis dataKey="month" stroke="var(--text-tertiary)" />
                      <YAxis stroke="var(--text-tertiary)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--surface-secondary)',
                          border: '1px solid var(--border-primary)',
                          borderRadius: '12px',
                          color: 'var(--text-primary)'
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="subscribers"
                        stroke="var(--brand-primary)"
                        strokeWidth={2}
                        dot={{ fill: 'var(--brand-primary)', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card>
                <h3 className="heading-4 mb-6">View Growth</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={historicalData}>
                      <defs>
                        <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--brand-secondary)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--brand-secondary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                      <XAxis dataKey="month" stroke="var(--text-tertiary)" />
                      <YAxis stroke="var(--text-tertiary)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--surface-secondary)',
                          border: '1px solid var(--border-primary)',
                          borderRadius: '12px',
                          color: 'var(--text-primary)'
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="views"
                        stroke="var(--brand-secondary)"
                        fillOpacity={1}
                        fill="url(#viewsGradient)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>

            {/* Channel Information */}
            <Card>
              <h3 className="heading-4 mb-6">Channel Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-[var(--surface-tertiary)] rounded-lg">
                    <span className="text-[var(--text-secondary)]">Channel Name</span>
                    <span className="text-[var(--text-primary)] font-medium">
                      {parsedStats.channelName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[var(--surface-tertiary)] rounded-lg">
                    <span className="text-[var(--text-secondary)]">Joined YouTube</span>
                    <span className="text-[var(--text-primary)] font-medium">
                      {parsedStats.joinedDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[var(--surface-tertiary)] rounded-lg">
                    <span className="text-[var(--text-secondary)]">Location</span>
                    <span className="text-[var(--text-primary)] font-medium">
                      {parsedStats.location}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-[var(--surface-tertiary)] rounded-lg">
                    <span className="text-[var(--text-secondary)]">Upload Frequency</span>
                    <span className="text-[var(--text-primary)] font-medium">
                      {parsedStats.uploadFrequency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[var(--surface-tertiary)] rounded-lg">
                    <span className="text-[var(--text-secondary)]">Content Score</span>
                    <span className="text-[var(--text-primary)] font-medium">
                      {parsedStats.contentScore}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[var(--surface-tertiary)] rounded-lg">
                    <span className="text-[var(--text-secondary)]">Viral Score</span>
                    <span className="text-[var(--text-primary)] font-medium">
                      {parsedStats.viralScore}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Content Strategy Analysis */}
            <Card>
              <div className="flex items-center mb-6">
                <Target className="w-5 h-5 text-blue-400 mr-2" />
                <h3 className="heading-4">Content Strategy Analysis</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      <span className="text-blue-300 font-medium">Upload Consistency</span>
                    </div>
                    <div className="text-2xl font-bold text-[var(--text-primary)] mb-2">85%</div>
                    <p className="text-[var(--text-secondary)] text-sm">
                      Regular upload schedule with {parsedStats.uploadFrequency} maintaining audience engagement
                    </p>
                  </div>

                  <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <span className="text-green-300 font-medium">Growth Velocity</span>
                    </div>
                    <div className="text-2xl font-bold text-[var(--text-primary)] mb-2">+12.4%</div>
                    <p className="text-[var(--text-secondary)] text-sm">
                      Monthly subscriber growth rate outperforming industry average
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <Globe className="w-4 h-4 text-purple-400" />
                      <span className="text-purple-300 font-medium">Audience Reach</span>
                    </div>
                    <div className="text-2xl font-bold text-[var(--text-primary)] mb-2">Global</div>
                    <p className="text-[var(--text-secondary)] text-sm">
                      Content resonates across multiple demographics and regions
                    </p>
                  </div>

                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-3">
                      <Clock className="w-4 h-4 text-orange-400" />
                      <span className="text-orange-300 font-medium">Optimal Timing</span>
                    </div>
                    <div className="text-2xl font-bold text-[var(--text-primary)] mb-2">Peak hrs</div>
                    <p className="text-[var(--text-secondary)] text-sm">
                      Posts align with audience activity patterns for maximum visibility
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Revenue & Monetization Insights */}
            <Card>
              <div className="flex items-center mb-6">
                <DollarSign className="w-5 h-5 text-green-400 mr-2" />
                <h3 className="heading-4">Revenue & Monetization Insights</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-green-500/10 border border-green-500/20 rounded-xl">
                  <div className="text-3xl font-bold text-green-400 mb-2">
                    {parsedStats.estimatedRevenue}
                  </div>
                  <div className="text-sm text-[var(--text-secondary)] mb-2">Monthly Revenue</div>
                  <div className="text-xs text-green-300">+23% vs last month</div>
                </div>

                <div className="text-center p-6 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <div className="text-3xl font-bold text-blue-400 mb-2">$2.45</div>
                  <div className="text-sm text-[var(--text-secondary)] mb-2">RPM (Revenue per Mille)</div>
                  <div className="text-xs text-blue-300">Industry average: $1.80</div>
                </div>

                <div className="text-center p-6 bg-purple-500/10 border border-purple-500/20 rounded-xl">
                  <div className="text-3xl font-bold text-purple-400 mb-2">4.2M</div>
                  <div className="text-sm text-[var(--text-secondary)] mb-2">Monetized Views</div>
                  <div className="text-xs text-purple-300">68% of total views</div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-[var(--surface-tertiary)] rounded-xl">
                <h4 className="text-[var(--text-primary)] font-semibold mb-3">Revenue Breakdown</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-[var(--text-tertiary)]">Ad Revenue</div>
                    <div className="font-medium text-[var(--text-primary)]">75%</div>
                  </div>
                  <div>
                    <div className="text-[var(--text-tertiary)]">Channel Memberships</div>
                    <div className="font-medium text-[var(--text-primary)]">12%</div>
                  </div>
                  <div>
                    <div className="text-[var(--text-tertiary)]">Super Chat</div>
                    <div className="font-medium text-[var(--text-primary)]">8%</div>
                  </div>
                  <div>
                    <div className="text-[var(--text-tertiary)]">Other</div>
                    <div className="font-medium text-[var(--text-primary)]">5%</div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Competitive Analysis */}
            <Card>
              <div className="flex items-center mb-6">
                <Award className="w-5 h-5 text-yellow-400 mr-2" />
                <h3 className="heading-4">Competitive Landscape</h3>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-[var(--surface-tertiary)] rounded-xl">
                    <h4 className="font-semibold text-[var(--text-primary)] mb-3">Market Position</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--text-secondary)]">Niche Ranking</span>
                        <span className="font-medium text-yellow-400">#3 in category</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--text-secondary)]">Share of Voice</span>
                        <span className="font-medium text-[var(--text-primary)]">24.7%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[var(--text-secondary)]">Growth Rate vs Competitors</span>
                        <span className="font-medium text-green-400">+2.3x faster</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-[var(--surface-tertiary)] rounded-xl">
                    <h4 className="font-semibold text-[var(--text-primary)] mb-3">Performance Benchmarks</h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-[var(--text-secondary)]">Engagement Rate</span>
                          <span className="text-green-400">Above Average</span>
                        </div>
                        <ProgressBar value={8.7} max={10} color="var(--color-success)" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-[var(--text-secondary)]">Upload Consistency</span>
                          <span className="text-blue-400">Excellent</span>
                        </div>
                        <ProgressBar value={85} color="var(--brand-primary)" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-[var(--text-secondary)]">Content Quality</span>
                          <span className="text-purple-400">Outstanding</span>
                        </div>
                        <ProgressBar value={92} color="var(--brand-secondary)" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl">
                  <div className="flex items-center space-x-2 mb-3">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span className="font-medium text-blue-300">Strategic Recommendations</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-[var(--text-secondary)]">Increase posting frequency during peak engagement hours</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-[var(--text-secondary)]">Leverage trending topics in your niche for higher visibility</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-[var(--text-secondary)]">Optimize thumbnail design based on top performers</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <div className="w-1.5 h-1.5 bg-orange-400 rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-[var(--text-secondary)]">Explore collaboration opportunities with similar channels</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default YouTubeStatsWorldClass;
