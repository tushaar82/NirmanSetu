import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Users,
  Bell,
  Shield,
  Save,
  Plus,
  Network,
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState('company');

  const handleSave = () => {
    toast.success('Settings saved successfully');
  };

  return (
    <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-500 mt-1">
            Manage company settings, users, and preferences
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 lg:w-1/2">
            <TabsTrigger value="company">
              <Building2 className="w-4 h-4 mr-2" />
              Company
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="w-4 h-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield className="w-4 h-4 mr-2" />
              Security
            </TabsTrigger>
          </TabsList>

          {/* Company Settings */}
          <TabsContent value="company" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input id="companyName" placeholder="Enter company name" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cin">CIN Number</Label>
                    <Input id="cin" placeholder="L12345AB1234ABC123456" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pan">PAN Number</Label>
                    <Input id="pan" placeholder="ABCDE1234F" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gst">GST Number</Label>
                    <Input id="gst" placeholder="27ABCDE1234F1Z5" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Registered Address</Label>
                  <textarea
                    id="address"
                    className="w-full min-h-[80px] p-3 border rounded-md"
                    placeholder="Enter registered address"
                  />
                </div>
                <Button onClick={handleSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Management */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>User Management</CardTitle>
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add User
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'Admin User', email: 'admin@example.com', role: 'Super Admin', status: 'active' },
                    { name: 'Compliance Officer', email: 'compliance@example.com', role: 'Compliance Officer', status: 'active' },
                    { name: 'Finance Manager', email: 'finance@example.com', role: 'Finance Manager', status: 'active' },
                  ].map((user, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-slate-500">{user.email}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="secondary">{user.role}</Badge>
                        <Badge className="bg-emerald-100 text-emerald-800">
                          {user.status}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Email Notifications', description: 'Receive email alerts for important updates' },
                  { label: 'Compliance Alerts', description: 'Get notified about upcoming compliance deadlines' },
                  { label: 'Incident Reports', description: 'Receive alerts for new safety incidents' },
                  { label: 'Weekly Summary', description: 'Get a weekly summary of all activities' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{item.label}</p>
                      <p className="text-sm text-slate-500">{item.description}</p>
                    </div>
                    <input type="checkbox" defaultChecked className="w-5 h-5" />
                  </div>
                ))}
                <Button onClick={handleSave} className="mt-4">
                  <Save className="w-4 h-4 mr-2" />
                  Save Preferences
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Two-Factor Authentication</Label>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-medium">Enable 2FA</p>
                        <p className="text-sm text-slate-500">
                          Add an extra layer of security to your account
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Configure</Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Password Policy</Label>
                  <div className="p-4 bg-slate-50 rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Minimum password length</span>
                      <span className="font-medium">8 characters</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Require special characters</span>
                      <input type="checkbox" defaultChecked className="w-4 h-4" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Password expiry</span>
                      <span className="font-medium">90 days</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Approval Matrix</Label>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Network className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-medium">Multi-Level Approval Workflows</p>
                        <p className="text-sm text-slate-500">
                          Configure approval rules and workflows for financial transactions
                        </p>
                      </div>
                    </div>
                    <Link to="/settings/approval-matrix">
                      <Button variant="outline">Configure</Button>
                    </Link>
                  </div>
                </div>
                <Button onClick={handleSave}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
    </div>
  );
}
