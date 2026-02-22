import { useAuthStore } from "@/stores/authStore";
import {
  ComplianceSummaryCards,
  ComplianceCalendar,
  ActivityFeed,
  QuickActions,
  SafetyTrendChart,
  FinancialOverviewWidget,
  ContractorComplianceGauge,
  RiskAlertBanner,
  AIInsightsCard,
  ProjectHealthCard,
} from "@/components/dashboard";
import { CreateProjectModal } from "@/components/modals";
import { useState } from "react";
import { HeartPulse } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  ArrowRight,
  MoreHorizontal,
  Calendar,
  Activity,
  Zap,
  TrendingUp,
  LayoutGrid,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Sample stats data
  const stats = {
    reraComplianceScore: 92,
    labourComplianceScore: 88,
    financialComplianceScore: 95,
    ehsSafetyScore: 85,
    contractorComplianceRate: 90,
    overallHealthScore: 90,
  };

  const projects = [
    { name: "Riverview Heights", id: "PRJ-001", status: "In Progress", progress: 75 },
    { name: "Sunrise Residency", id: "PRJ-002", status: "Planning", progress: 25 },
    { name: "Green Valley Complex", id: "PRJ-003", status: "In Progress", progress: 45 },
  ];

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-6">
      {/* Risk Alert Banner */}
      <RiskAlertBanner />

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            {greeting()}, {user?.name || "there"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here's what's happening with your projects today
          </p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
          onClick={() => setIsCreateModalOpen(true)}
        >
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column - 2/3 */}
        <div className="xl:col-span-2 space-y-6">
          {/* Quick Actions */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="h-5 w-5 text-blue-500" />
              <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
            </div>
            <QuickActions />
          </section>

          {/* Compliance Scores */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-500" />
                <h2 className="text-base font-semibold text-slate-900">Compliance Overview</h2>
              </div>
              <Button variant="ghost" size="sm" className="text-slate-500 hover:text-slate-700 gap-1">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <ComplianceSummaryCards stats={stats} />
          </section>

          {/* Recent Projects */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900">Recent Projects</h2>
              <Button variant="ghost" size="sm" className="text-slate-500 hover:text-slate-700 gap-1">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">{project.name[0]}</span>
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-slate-900">{project.name}</h3>
                          <p className="text-xs text-slate-500">{project.id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="hidden sm:block w-24">
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                project.progress >= 75 ? "bg-emerald-500" :
                                project.progress >= 50 ? "bg-blue-500" :
                                project.progress >= 25 ? "bg-amber-500" : "bg-red-500"
                              )}
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                          <p className="text-xs text-slate-500 mt-1 text-right">{project.progress}%</p>
                        </div>
                        <span
                          className={cn(
                            "text-xs font-medium px-2.5 py-1 rounded-full",
                            project.status === "In Progress" && "bg-blue-50 text-blue-700",
                            project.status === "Planning" && "bg-amber-50 text-amber-700",
                            project.status === "Completed" && "bg-emerald-50 text-emerald-700"
                          )}
                        >
                          {project.status}
                        </span>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-600">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Safety Trend Chart - moved here to reduce gap */}
          <section>
            <SafetyTrendChart />
          </section>
        </div>

        {/* Right Column - 1/3 */}
        <div className="space-y-6">
          {/* Activity Feed */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-5 w-5 text-violet-500" />
              <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
            </div>
            <Card>
              <CardContent className="p-0">
                <ActivityFeed />
              </CardContent>
            </Card>
          </section>

          {/* Compliance Calendar */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="h-5 w-5 text-amber-500" />
              <h2 className="text-base font-semibold text-slate-900">Upcoming Deadlines</h2>
            </div>
            <Card>
              <CardContent className="p-0">
                <ComplianceCalendar />
              </CardContent>
            </Card>
          </section>
        </div>
      </div>

      {/* Stats Row - Financial Health, Contractor Status, Project Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Financial Overview */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <LayoutGrid className="h-5 w-5 text-blue-500" />
            <h2 className="text-base font-semibold text-slate-900">Financial Health</h2>
          </div>
          <FinancialOverviewWidget />
        </section>

        {/* Contractor Compliance */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-violet-500" />
            <h2 className="text-base font-semibold text-slate-900">Contractor Status</h2>
          </div>
          <ContractorComplianceGauge />
        </section>

        {/* Project Health */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <HeartPulse className="h-5 w-5 text-rose-500" />
            <h2 className="text-base font-semibold text-slate-900">Project Health</h2>
          </div>
          <ProjectHealthCard />
        </section>
      </div>

      {/* AI Insights */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <h2 className="text-base font-semibold text-slate-900">Smart Recommendations</h2>
        </div>
        <AIInsightsCard />
      </section>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}

export default DashboardPage;
