import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  TrendingUp,
  TrendingDown,
  FileText,
  Download,
  Plus,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Receipt,
  Calculator,
  IndianRupee,
} from 'lucide-react';
import { CreateTransactionModal } from '@/components/modals';

// Mock projects for transaction modal
const mockProjectsForModal = [
  { id: 'proj-001', name: 'Sunrise Residency Tower A' },
  { id: 'proj-002', name: 'Sunrise Residency Tower B' },
  { id: 'proj-003', name: 'Green Valley Commercial Complex' },
  { id: 'proj-004', name: 'Metro Heights Phase 1' },
];

// Mock data for financial overview
const mockStats = {
  totalRevenue: 28500000,
  totalExpenses: 19200000,
  pendingInvoices: 3200000,
  pendingTDS: 450000,
  gstPayable: 1680000,
  escrowBalance: 8500000,
};

const mockTransactions = [
  { id: '1', date: '2024-02-15', description: 'Client Payment - Tower A', type: 'income', amount: 1500000, status: 'completed' },
  { id: '2', date: '2024-02-14', description: 'Vendor Payment - Steel Supply', type: 'expense', amount: -850000, status: 'completed' },
  { id: '3', date: '2024-02-13', description: 'GST Payment - Jan 2024', type: 'expense', amount: -420000, status: 'completed' },
  { id: '4', date: '2024-02-12', description: 'Client Payment - Tower B', type: 'income', amount: 2300000, status: 'pending' },
  { id: '5', date: '2024-02-10', description: 'Labour Wages - Week 6', type: 'expense', amount: -380000, status: 'completed' },
];

const mockInvoices = [
  { id: 'INV-2024-001', client: 'ABC Corp', project: 'Sunrise Residency', amount: 1500000, date: '2024-02-01', dueDate: '2024-03-01', status: 'paid' },
  { id: 'INV-2024-002', client: 'XYZ Builders', project: 'Green Valley', amount: 2300000, date: '2024-02-10', dueDate: '2024-03-10', status: 'pending' },
  { id: 'INV-2024-003', client: 'Metro Developers', project: 'City Center', amount: 850000, date: '2024-02-15', dueDate: '2024-03-15', status: 'overdue' },
];

export function FinancialHubPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'invoices' | 'tds' | 'gst'>('overview');
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Financial Hub</h1>
            <p className="text-gray-600">Manage invoices, TDS, GST, and financial compliance</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button
              className="bg-amber-600 hover:bg-amber-700"
              onClick={() => setIsTransactionModalOpen(true)}
            >
              <IndianRupee className="h-4 w-4 mr-2" />
              Record Transaction
            </Button>
            <Button className="bg-brand-primary hover:bg-brand-primary/90">
              <Plus className="h-4 w-4 mr-2" />
              New Invoice
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b">
          {[
            { id: 'overview', label: 'Overview', icon: Wallet },
            { id: 'transactions', label: 'Transactions', icon: IndianRupee },
            { id: 'invoices', label: 'Invoices', icon: FileText },
            { id: 'tds', label: 'TDS', icon: Calculator },
            { id: 'gst', label: 'GST', icon: Receipt },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Revenue (YTD)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-bold">{formatCurrency(mockStats.totalRevenue)}</div>
                    <Badge variant="outline" className="text-green-600 bg-green-50">
                      <ArrowUpRight className="h-3 w-3 mr-1" />
                      +12%
                    </Badge>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-bold">{formatCurrency(mockStats.totalExpenses)}</div>
                    <Badge variant="outline" className="text-red-600 bg-red-50">
                      <ArrowDownRight className="h-3 w-3 mr-1" />
                      +8%
                    </Badge>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Escrow Balance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-brand-primary">
                    {formatCurrency(mockStats.escrowBalance)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">Net Profit</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(mockStats.totalRevenue - mockStats.totalExpenses)}
                    </div>
                    <Badge variant="outline" className="text-green-600 bg-green-50">
                      +18%
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Pending Items */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="border-amber-200 bg-amber-50/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-amber-800">Pending Invoices</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-amber-900">
                    {formatCurrency(mockStats.pendingInvoices)}
                  </div>
                  <p className="text-sm text-amber-700 mt-1">3 invoices awaiting payment</p>
                </CardContent>
              </Card>
              <Card className="border-red-200 bg-red-50/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-red-800">TDS Payable</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-900">
                    {formatCurrency(mockStats.pendingTDS)}
                  </div>
                  <p className="text-sm text-red-700 mt-1">Due by 7th of next month</p>
                </CardContent>
              </Card>
              <Card className="border-blue-200 bg-blue-50/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-blue-800">GST Payable</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-900">
                    {formatCurrency(mockStats.gstPayable)}
                  </div>
                  <p className="text-sm text-blue-700 mt-1">Due by 20th of next month</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockTransactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-10 w-10 rounded-full flex items-center justify-center ${
                            transaction.type === 'income'
                              ? 'bg-green-100 text-green-600'
                              : 'bg-red-100 text-red-600'
                          }`}
                        >
                          {transaction.type === 'income' ? (
                            <TrendingUp className="h-5 w-5" />
                          ) : (
                            <TrendingDown className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{transaction.description}</div>
                          <div className="text-sm text-gray-500">{transaction.date}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-medium ${
                            transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {transaction.amount > 0 ? '+' : ''}
                          {formatCurrency(transaction.amount)}
                        </div>
                        <Badge
                          variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Invoices Tab */}
        {activeTab === 'invoices' && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>All Invoices</CardTitle>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input placeholder="Search invoices..." className="pl-10 w-64" />
                </div>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockInvoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{invoice.id}</div>
                        <div className="text-sm text-gray-500">{invoice.client}</div>
                        <div className="text-xs text-gray-400">{invoice.project}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">{formatCurrency(invoice.amount)}</div>
                      <div className="text-sm text-gray-500">Due: {invoice.dueDate}</div>
                      <Badge
                        className={`mt-1 ${
                          invoice.status === 'paid'
                            ? 'bg-green-100 text-green-800'
                            : invoice.status === 'overdue'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* TDS Tab */}
        {activeTab === 'tds' && (
          <Card>
            <CardHeader>
              <CardTitle>TDS Compliance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-8 text-center text-gray-500">
                <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>TDS management features coming soon</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* GST Tab */}
        {activeTab === 'gst' && (
          <Card>
            <CardHeader>
              <CardTitle>GST Returns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-8 text-center text-gray-500">
                <Receipt className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>GST return filing features coming soon</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>All Transactions</CardTitle>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input placeholder="Search transactions..." className="pl-10 w-64" />
                </div>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <Button
                  className="bg-amber-600 hover:bg-amber-700"
                  onClick={() => setIsTransactionModalOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Record Transaction
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
                        transaction.type === 'income' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {transaction.type === 'income' ? (
                          <ArrowUpRight className="h-6 w-6 text-green-600" />
                        ) : (
                          <ArrowDownRight className="h-6 w-6 text-red-600" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{transaction.description}</div>
                        <div className="text-sm text-gray-500">{transaction.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-medium ${
                        transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatCurrency(Math.abs(transaction.amount))}
                      </div>
                      <Badge
                        className={`mt-1 ${
                          transaction.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {transaction.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Create Transaction Modal */}
        <CreateTransactionModal
          isOpen={isTransactionModalOpen}
          onClose={() => setIsTransactionModalOpen(false)}
          projects={mockProjectsForModal}
        />
      </div>
  );
}
