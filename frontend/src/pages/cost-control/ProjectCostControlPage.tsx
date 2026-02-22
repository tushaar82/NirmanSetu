import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle,
  Building,
  Package,
  Users,
  HardHat,
  Truck,
  FileText,
  Zap,
  Shield,
  MoreHorizontal,
  Download,
  Plus,
  Bell,
  DollarSign
} from 'lucide-react';
import { costControlApi } from '@/api/costControl.api';
import { useToast } from '@/hooks/useToast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { 
  VarianceAlert, 
  CategorySummary
} from '@/types/costControl';
import { 
  formatCurrency, 
  getVarianceStatus
} from '@/types/costControl';

// Icon mapping for categories
const categoryIcons: Record<string, React.ElementType> = {
  'Materials': Package,
  'Labor': Users,
  'Contractor': HardHat,
  'Equipment': Truck,
  'Overhead': Building,
  'Permits': FileText,
  'Utilities': Zap,
  'Contingency': Shield,
  'Marketing': TrendingUp,
  'Financing': DollarSign,
  'Other': MoreHorizontal,
};

// Variance Badge Component
const VarianceBadge: React.FC<{ percent: number }> = ({ percent }) => {
  const isOver = percent > 0;
  const status = getVarianceStatus(percent);
  
  return (
    <Badge className={`
      ${status === 'over_budget' ? 'bg-red-100 text-red-800 hover:bg-red-100' : ''}
      ${status === 'at_risk' ? 'bg-orange-100 text-orange-800 hover:bg-orange-100' : ''}
      ${status === 'on_track' && percent <= 0 ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}
      ${status === 'on_track' && percent > 0 ? 'bg-blue-100 text-blue-800 hover:bg-blue-100' : ''}
    `}>
      {isOver ? '+' : ''}{percent.toFixed(1)}%
    </Badge>
  );
};

// Alert Card Component
const AlertCard: React.FC<{ 
  alert: VarianceAlert; 
  onAcknowledge: (id: string) => void;
}> = ({ alert, onAcknowledge }) => (
  <Card className={`mb-3 ${alert.isRead ? 'opacity-60' : ''} ${
    alert.severity === 'critical' ? 'border-red-300' : 
    alert.severity === 'warning' ? 'border-orange-300' : 'border-blue-300'
  }`}>
    <CardContent className="p-4">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className={`w-4 h-4 ${
              alert.severity === 'critical' ? 'text-red-600' : 
              alert.severity === 'warning' ? 'text-orange-600' : 'text-blue-600'
            }`} />
            <span className="font-semibold text-sm">{alert.projectName}</span>
            <Badge variant="outline" className={`
              ${alert.severity === 'critical' ? 'border-red-300 text-red-700' : ''}
              ${alert.severity === 'warning' ? 'border-orange-300 text-orange-700' : ''}
              ${alert.severity === 'info' ? 'border-blue-300 text-blue-700' : ''}
            `}>
              {alert.severity.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-1">
            Category: {alert.categoryName}
          </p>
          <p className="text-sm">{alert.message}</p>
          <div className="flex items-center gap-4 mt-2 text-xs">
            <span>Budgeted: {formatCurrency(alert.budgetedAmount)}</span>
            <span>Actual: {formatCurrency(alert.actualAmount)}</span>
            <VarianceBadge percent={alert.variancePercent} />
          </div>
        </div>
        {!alert.isRead && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onAcknowledge(alert.id)}
          >
            Acknowledge
          </Button>
        )}
      </div>
    </CardContent>
  </Card>
);

// Category Card Component
const CategoryCard: React.FC<{ category: CategorySummary }> = ({ category }) => {
  const Icon = categoryIcons[category.name] || Package;
  const status = getVarianceStatus(category.variancePercent);
  const spentPercent = (category.actual / category.budgeted) * 100;
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              status === 'over_budget' ? 'bg-red-100 text-red-600' :
              status === 'at_risk' ? 'bg-orange-100 text-orange-600' :
              'bg-blue-100 text-blue-600'
            }`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">{category.name}</h4>
              <p className="text-xs text-muted-foreground">
                {spentPercent.toFixed(0)}% spent
              </p>
            </div>
          </div>
          <VarianceBadge percent={category.variancePercent} />
        </div>
        
        <Progress 
          value={Math.min(spentPercent, 100)} 
          className={`h-2 ${
            status === 'over_budget' ? 'bg-red-100' :
            status === 'at_risk' ? 'bg-orange-100' :
            'bg-blue-100'
          }`}
        />
        
        <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
          <div>
            <p className="text-muted-foreground">Budgeted</p>
            <p className="font-medium">{formatCurrency(category.budgeted)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Actual</p>
            <p className={`font-medium ${
              category.actual > category.budgeted ? 'text-red-600' : ''
            }`}>
              {formatCurrency(category.actual)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Committed</p>
            <p className="font-medium">{formatCurrency(category.committed)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Projected</p>
            <p className="font-medium">{formatCurrency(category.projected)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Main Project Cost Control Page
const ProjectCostControlPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState<string>('proj_001');
  // Fetch all project summaries
  const { data: projectSummaries } = useQuery({
    queryKey: ['costControl', 'summaries'],
    queryFn: () => costControlApi.getAllProjectSummaries(),
  });
  
  // Fetch selected project summary
  const { data: projectSummary } = useQuery({
    queryKey: ['costControl', 'summary', selectedProjectId],
    queryFn: () => costControlApi.getProjectSummary(selectedProjectId),
    enabled: !!selectedProjectId,
  });
  
  // Fetch alerts
  const { data: alerts } = useQuery({
    queryKey: ['costControl', 'alerts'],
    queryFn: () => costControlApi.getAlerts({ unreadOnly: true }),
  });
  
  // Fetch alert stats
  const { data: alertStats } = useQuery({
    queryKey: ['costControl', 'alertStats'],
    queryFn: () => costControlApi.getAlertStats(),
  });
  
  // Acknowledge alert mutation
  const acknowledgeMutation = useMutation({
    mutationFn: (alertId: string) => costControlApi.acknowledgeAlert(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['costControl', 'alerts'] });
      queryClient.invalidateQueries({ queryKey: ['costControl', 'alertStats'] });
      toast({ title: 'Alert acknowledged' });
    },
  });
  
  // Calculate overall stats
  const totalBudget = projectSummaries?.reduce((sum, p) => sum + p.totalBudget, 0) || 0;
  const totalActual = projectSummaries?.reduce((sum, p) => sum + p.totalActual, 0) || 0;
  const overallVariance = totalActual - totalBudget;
  const overallVariancePercent = totalBudget > 0 ? (overallVariance / totalBudget) * 100 : 0;
  const projectsOverBudget = projectSummaries?.filter(p => p.overallVariancePercent > 5).length || 0;
  
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Project Cost Control</h1>
          <p className="text-muted-foreground">
            Track budget vs actual spending and monitor cost variances
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
            <SelectTrigger className="w-[280px]">
              <Building className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Select project" />
            </SelectTrigger>
            <SelectContent>
              {projectSummaries?.map(project => (
                <SelectItem key={project.projectId} value={project.projectId}>
                  {project.projectName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>
      
      {/* Stats Overview */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Budget</p>
            <p className="text-2xl font-bold">{formatCurrency(totalBudget)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Actual</p>
            <p className={`text-2xl font-bold ${totalActual > totalBudget ? 'text-red-600' : ''}`}>
              {formatCurrency(totalActual)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Variance</p>
            <p className={`text-2xl font-bold ${
              overallVariance > 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              {overallVariance > 0 ? '+' : ''}{formatCurrency(overallVariance)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Variance %</p>
            <div className="flex items-center gap-2">
              <p className={`text-2xl font-bold ${
                overallVariancePercent > 5 ? 'text-red-600' : 
                overallVariancePercent > 0 ? 'text-orange-600' : 'text-green-600'
              }`}>
                {overallVariancePercent > 0 ? '+' : ''}{overallVariancePercent.toFixed(1)}%
              </p>
              {overallVariancePercent > 0 ? (
                <TrendingUp className="w-5 h-5 text-red-600" />
              ) : (
                <TrendingDown className="w-5 h-5 text-green-600" />
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Projects Over Budget</p>
            <p className={`text-2xl font-bold ${projectsOverBudget > 0 ? 'text-red-600' : ''}`}>
              {projectsOverBudget}
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Main Content */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Project Details */}
        <div className="col-span-2 space-y-6">
          {/* Project Summary Card */}
          {projectSummary && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>{projectSummary.projectName}</CardTitle>
                    <CardDescription>
                      Project Progress: {projectSummary.overallProgress}%
                    </CardDescription>
                  </div>
                  <Badge className={`
                    ${projectSummary.overallVariancePercent > 10 ? 'bg-red-100 text-red-800' : ''}
                    ${projectSummary.overallVariancePercent > 5 ? 'bg-orange-100 text-orange-800' : ''}
                    ${projectSummary.overallVariancePercent <= 5 ? 'bg-green-100 text-green-800' : ''}
                  `}>
                    {projectSummary.overallVariancePercent > 5 ? 'Over Budget' : 'On Track'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Total Budget</p>
                    <p className="text-xl font-bold">{formatCurrency(projectSummary.totalBudget)}</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Actual</p>
                    <p className={`text-xl font-bold ${
                      projectSummary.totalActual > projectSummary.totalBudget ? 'text-red-600' : ''
                    }`}>
                      {formatCurrency(projectSummary.totalActual)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Committed</p>
                    <p className="text-xl font-bold">{formatCurrency(projectSummary.totalCommitted)}</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Projected Final</p>
                    <p className="text-xl font-bold">{formatCurrency(projectSummary.totalProjected)}</p>
                  </div>
                </div>
                
                {/* Overall Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Budget Utilization</span>
                    <span>{((projectSummary.totalActual / projectSummary.totalBudget) * 100).toFixed(1)}%</span>
                  </div>
                  <Progress 
                    value={(projectSummary.totalActual / projectSummary.totalBudget) * 100} 
                    className="h-3"
                  />
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Category Breakdown */}
          <Tabs defaultValue="grid">
            <TabsList>
              <TabsTrigger value="grid">Grid View</TabsTrigger>
              <TabsTrigger value="table">Table View</TabsTrigger>
            </TabsList>
            
            <TabsContent value="grid" className="mt-4">
              <div className="grid grid-cols-3 gap-4">
                {projectSummary?.categorySummaries.map(category => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="table" className="mt-4">
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Budgeted</TableHead>
                        <TableHead className="text-right">Actual</TableHead>
                        <TableHead className="text-right">Committed</TableHead>
                        <TableHead className="text-right">Projected</TableHead>
                        <TableHead className="text-right">Variance</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {projectSummary?.categorySummaries.map(category => (
                        <TableRow key={category.id}>
                          <TableCell className="font-medium">{category.name}</TableCell>
                          <TableCell className="text-right">{formatCurrency(category.budgeted)}</TableCell>
                          <TableCell className={`text-right ${
                            category.actual > category.budgeted ? 'text-red-600' : ''
                          }`}>
                            {formatCurrency(category.actual)}
                          </TableCell>
                          <TableCell className="text-right">{formatCurrency(category.committed)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(category.projected)}</TableCell>
                          <TableCell className="text-right">
                            <VarianceBadge percent={category.variancePercent} />
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={`
                              ${category.status === 'over_budget' ? 'border-red-300 text-red-700' : ''}
                              ${category.status === 'at_risk' ? 'border-orange-300 text-orange-700' : ''}
                              ${category.status === 'on_track' ? 'border-green-300 text-green-700' : ''}
                            `}>
                              {category.status.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Right Column - Alerts */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Variance Alerts
                  {alertStats && alertStats.unread > 0 && (
                    <Badge variant="secondary">{alertStats.unread}</Badge>
                  )}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {/* Alert Stats */}
              {alertStats && (
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="text-center p-2 bg-red-50 rounded">
                    <p className="text-lg font-bold text-red-600">{alertStats.critical}</p>
                    <p className="text-xs text-red-600">Critical</p>
                  </div>
                  <div className="text-center p-2 bg-orange-50 rounded">
                    <p className="text-lg font-bold text-orange-600">{alertStats.warning}</p>
                    <p className="text-xs text-orange-600">Warning</p>
                  </div>
                  <div className="text-center p-2 bg-blue-50 rounded">
                    <p className="text-lg font-bold text-blue-600">{alertStats.info}</p>
                    <p className="text-xs text-blue-600">Info</p>
                  </div>
                </div>
              )}
              
              <ScrollArea className="h-[500px]">
                {alerts?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                    <p>No active alerts</p>
                  </div>
                ) : (
                  alerts?.map(alert => (
                    <AlertCard
                      key={alert.id}
                      alert={alert}
                      onAcknowledge={(id) => acknowledgeMutation.mutate(id)}
                    />
                  ))
                )}
              </ScrollArea>
            </CardContent>
          </Card>
          
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="w-4 h-4 mr-2" />
                Add Transaction
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <FileText className="w-4 h-4 mr-2" />
                View Budget Revision History
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="w-4 h-4 mr-2" />
                Cost Trends
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProjectCostControlPage;
