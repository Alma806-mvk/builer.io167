import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Eye,
  Users,
  Clock,
  Heart,
  MessageSquare,
  Share2,
  ThumbsUp,
  PlayCircle,
  Calendar,
  Target,
  Award,
  Zap,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
  MapPin,
  Lightbulb,
  Brain,
  Star,
  Filter,
  Download,
  RefreshCw,
  Settings,
  Search,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  Minus,
  Plus,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Info,
  Sparkles,
  Video,
  Music,
  Image,
  FileText,
  DollarSign,
  PieChart,
  Activity,
  Wifi,
  WifiOff,
} from "lucide-react";

// Import our world-class components
import {
  Button,
  Card,
  Badge,
  GradientText,
  StatCard,
  ProgressBar,
  Input,
  QuickActionCard,
  EmptyState,
  TabHeader,
} from "./ui/WorldClassComponents";

interface ChannelMetrics {
  subscribers: number;
  totalViews: number;
  totalVideos: number;
  avgViewDuration: number;
  engagement: number;
  revenue: number;
  growth: {
    subscribers: number;
    views: number;
    engagement: number;
  };
}

interface VideoPerformance {
  id: string;
  title: string;
  thumbnail: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  duration: number;
  publishedAt: Date;
  ctr: number;
  retention: number;
  revenue: number;
  tags: string[];
  category: string;
}

interface AudienceInsight {
  demographic: string;
  percentage: number;
  growth: number;
  engagement: number;
  retention: number;
}

interface ContentSuggestion {
  id: string;
  title: string;
  description: string;
  category: string;
  potential: number;
  competition: string;
  trending: boolean;
  tags: string[];
}

interface YouTubeAnalysisWorldClassProps {
  userPlan?: string;
  onNavigateToTab?: (tab: string) => void;
}

const YouTubeAnalysisWorldClass: React.FC<YouTubeAnalysisWorldClassProps> = ({
  userPlan = "free",
  onNavigateToTab,
}) => {
  const [channelUrl, setChannelUrl] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [timeRange, setTimeRange] = useState("30d");
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyzeChannel = () => {
    if (!channelUrl.trim()) return;

    setIsAnalyzing(true);
    // Simulate analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      setHasAnalyzed(true);
    }, 3000);
  };



  // Show the initial search interface similar to YouTube Stats
  if (!hasAnalyzed) {
    return (
      <div className="space-y-8">
        <TabHeader
          title="YouTube Channel Analysis"
          subtitle="Get comprehensive statistics and analysis for any YouTube channel"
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
              disabled={!channelUrl.trim() || isAnalyzing}
              icon={isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            >
              {isAnalyzing ? "Analyzing..." : "Analyze Channel"}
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
                    Analysis Focus
                  </label>
                  <select className="input-base">
                    <option value="all">All Metrics</option>
                    <option value="content">Content Analysis</option>
                    <option value="growth">Growth Analysis</option>
                    <option value="competitive">Competitive Intel</option>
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
            color="#6366f1"
            onClick={() => {}}
            badge="Pro"
          />
          <QuickActionCard
            title="Upload Templates"
            description="Download optimized video templates"
            icon={<Download />}
            color="#f59e0b"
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

  // After analysis is complete, show results (simplified for now)
  return (
    <div className="space-y-8">
      <TabHeader
        title="YouTube Channel Analysis"
        subtitle={`Analysis results for ${channelUrl}`}
        icon={<BarChart3 />}
        badge="Analysis Complete"
        actions={
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" onClick={() => setHasAnalyzed(false)}>
              <ArrowLeft className="w-4 h-4" />
              New Analysis
            </Button>
            <Button variant="secondary" size="sm">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        }
      />

      {/* Analysis Results */}
      <Card>
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
            Analysis Complete
          </h3>
          <p className="text-[var(--text-secondary)]">
            Your YouTube channel analysis is ready. View detailed insights, performance metrics, and growth recommendations.
          </p>
          <div className="mt-6">
            <Button variant="primary" onClick={() => onNavigateToTab?.('channelAnalysis')}>
              View Full Analysis
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default YouTubeAnalysisWorldClass;
