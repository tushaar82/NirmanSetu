import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { workersApi, attendanceApi } from '@/api';
import type { Worker } from '@/types';
import { toast } from 'sonner';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Save,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

type AttendanceStatus = 'P' | 'A' | 'H' | 'O' | 'L' | 'W' | '';

const statusConfig: Record<AttendanceStatus, { label: string; color: string; bg: string }> = {
  P: { label: 'Present', color: 'text-green-700', bg: 'bg-green-100 hover:bg-green-200' },
  A: { label: 'Absent', color: 'text-red-700', bg: 'bg-red-100 hover:bg-red-200' },
  H: { label: 'Half Day', color: 'text-amber-700', bg: 'bg-amber-100 hover:bg-amber-200' },
  O: { label: 'OT', color: 'text-blue-700', bg: 'bg-blue-100 hover:bg-blue-200' },
  L: { label: 'Leave', color: 'text-purple-700', bg: 'bg-purple-100 hover:bg-purple-200' },
  W: { label: 'Weekly Off', color: 'text-gray-700', bg: 'bg-gray-100 hover:bg-gray-200' },
  '': { label: '-', color: 'text-gray-400', bg: 'bg-gray-50 hover:bg-gray-100' },
};

const statusOrder: AttendanceStatus[] = ['', 'P', 'A', 'H', 'O', 'L', 'W'];

export function AttendanceGridPage() {
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceStatus>>({});

  // Get last day of the month
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  // Generate days array
  const days = useMemo(() => {
    const daysArray = [];
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      daysArray.push({
        day: i,
        weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
      });
    }
    return daysArray;
  }, [currentDate, lastDayOfMonth]);

  // Fetch workers
  const { data: workersResponse, isLoading: workersLoading } = useQuery({
    queryKey: ['workers'],
    queryFn: () => workersApi.getAllWorkers(),
  });

  const workers = workersResponse?.data?.data || [];

  // Mark attendance mutation
  const markAttendanceMutation = useMutation({
    mutationFn: attendanceApi.saveAttendanceBulk,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Attendance saved successfully!');
    },
    onError: () => {
      toast.error('Failed to save attendance');
    },
  });

  // Update attendance status
  const toggleStatus = (workerId: string, day: number) => {
    const key = `${workerId}-${day}`;
    const currentStatus = attendanceData[key] || '';
    const currentIndex = statusOrder.indexOf(currentStatus);
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];

    setAttendanceData((prev) => ({
      ...prev,
      [key]: nextStatus,
    }));
  };

  // Navigate months
  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Save attendance
  const saveAttendance = () => {
    const records: Array<{ workerId: string; date: string; status: string }> = [];
    Object.entries(attendanceData).forEach(([key, status]) => {
      if (status) {
        const [workerId, day] = key.split('-');
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), parseInt(day));
        records.push({
          workerId,
          date: date.toISOString().split('T')[0],
          status,
        });
      }
    });

    if (records.length > 0) {
      markAttendanceMutation.mutate({ records });
    }
  };

  // Calculate summary stats
  const presentCount = Object.values(attendanceData).filter((s) => s === 'P' || s === 'O').length;
  const absentCount = Object.values(attendanceData).filter((s) => s === 'A').length;
  const halfDayCount = Object.values(attendanceData).filter((s) => s === 'H').length;

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Attendance Grid</h1>
            <p className="text-gray-600">Mark daily attendance for all workers</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={previousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2 px-4 py-2 bg-white border rounded-md">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="font-medium">
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
            </div>
            <Button variant="outline" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              onClick={saveAttendance}
              disabled={markAttendanceMutation.isPending}
              className="bg-brand-primary hover:bg-brand-primary/90"
            >
              <Save className="h-4 w-4 mr-2" />
              {markAttendanceMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Total Workers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workers.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Present Today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{presentCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                Absent
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{absentCount}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600" />
                Half Day
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{halfDayCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3">
          {Object.entries(statusConfig)
            .filter(([key]) => key !== '')
            .map(([key, config]) => (
              <div key={key} className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${config.bg} ${config.color}`}>
                  {key}
                </span>
                <span className="text-sm text-gray-600">{config.label}</span>
              </div>
            ))}
        </div>

        {/* Attendance Grid */}
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <div className="min-w-max">
              {/* Header Row */}
              <div className="flex border-b bg-gray-50">
                <div className="w-48 p-3 font-medium text-sm text-gray-700 sticky left-0 bg-gray-50 border-r">
                  Worker Name
                </div>
                {days.map((day) => (
                  <div
                    key={day.day}
                    className={`w-10 p-2 text-center text-xs font-medium border-r ${
                      day.isWeekend ? 'bg-red-50 text-red-700' : 'text-gray-700'
                    }`}
                  >
                    <div>{day.day}</div>
                    <div className="text-[10px]">{day.weekday}</div>
                  </div>
                ))}
                <div className="w-16 p-3 text-center text-xs font-medium text-gray-700 border-r">P</div>
                <div className="w-16 p-3 text-center text-xs font-medium text-gray-700 border-r">A</div>
                <div className="w-16 p-3 text-center text-xs font-medium text-gray-700">Total</div>
              </div>

              {/* Worker Rows */}
              {workersLoading ? (
                <div className="p-8 text-center text-gray-500">Loading workers...</div>
              ) : workers.length === 0 ? (
                <div className="p-8 text-center text-gray-500">No workers found</div>
              ) : (
                workers.map((worker: Worker) => {
                  const present = days.filter(
                    (d) => attendanceData[`${worker.id}-${d.day}`] === 'P'
                  ).length;
                  const absent = days.filter(
                    (d) => attendanceData[`${worker.id}-${d.day}`] === 'A'
                  ).length;
                  const ot = days.filter((d) => attendanceData[`${worker.id}-${d.day}`] === 'O').length;

                  return (
                    <div key={worker.id} className="flex border-b hover:bg-gray-50">
                      <div className="w-48 p-3 text-sm sticky left-0 bg-white border-r">
                        <div className="font-medium text-gray-900">{worker.name}</div>
                        <div className="text-xs text-gray-500">{worker.designation}</div>
                      </div>
                      {days.map((day) => {
                        const status = attendanceData[`${worker.id}-${day.day}`] || '';
                        const config = statusConfig[status];
                        return (
                          <button
                            key={day.day}
                            onClick={() => toggleStatus(worker.id, day.day)}
                            className={`w-10 h-12 text-xs font-medium border-r transition-colors ${config.bg} ${config.color}`}
                          >
                            {status || '-'}
                          </button>
                        );
                      })}
                      <div className="w-16 p-3 text-center text-sm font-medium text-green-600 border-r">
                        {present + ot}
                      </div>
                      <div className="w-16 p-3 text-center text-sm font-medium text-red-600 border-r">
                        {absent}
                      </div>
                      <div className="w-16 p-3 text-center text-sm font-medium text-gray-700">
                        {present + ot + absent}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">How to Mark Attendance</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Click on any cell to cycle through attendance statuses</li>
            <li>• P = Present, A = Absent, H = Half Day, O = Overtime, L = Leave, W = Weekly Off</li>
            <li>• Click Save button to persist changes</li>
            <li>• Use arrow buttons to navigate between months</li>
          </ul>
        </div>
    </div>
  );
}
