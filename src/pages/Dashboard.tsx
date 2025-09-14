import React from 'react';
import { Users, BookOpen, Calendar, TrendingUp, Clock, Award } from 'lucide-react';
import { StatsCard } from '../components/dashboard/StatsCard';
import { Card } from '../components/ui/card';

export function Dashboard() {
  const stats = [
    {
      title: 'Total Students',
      value: '156',
      change: '+12%',
      trend: 'up' as const,
      icon: Users,
      color: 'blue'
    },
    {
      title: 'Classes Today',
      value: '8',
      change: '+2',
      trend: 'up' as const,
      icon: BookOpen,
      color: 'green'
    },
    {
      title: 'Attendance Rate',
      value: '94%',
      change: '+3%',
      trend: 'up' as const,
      icon: TrendingUp,
      color: 'purple'
    },
    {
      title: 'Average Grade',
      value: '87.5',
      change: '+1.2',
      trend: 'up' as const,
      icon: Award,
      color: 'orange'
    }
  ];

  const recentActivities = [
    { id: 1, activity: 'Grade 10A Math test results uploaded', time: '2 hours ago', type: 'grades' },
    { id: 2, activity: 'Attendance marked for Grade 9B', time: '3 hours ago', type: 'attendance' },
    { id: 3, activity: 'New student enrolled: አበበ ተስፋዬ', time: '5 hours ago', type: 'student' },
    { id: 4, activity: 'Teaching plan updated for Physics', time: '1 day ago', type: 'plan' },
  ];

  const upcomingClasses = [
    { id: 1, subject: 'Mathematics', grade: '10A', time: '09:00 AM', room: 'Room 101' },
    { id: 2, subject: 'Physics', grade: '11B', time: '10:30 AM', room: 'Lab 2' },
    { id: 3, subject: 'Chemistry', grade: '12A', time: '02:00 PM', room: 'Lab 1' },
    { id: 4, subject: 'Biology', grade: '9C', time: '03:30 PM', room: 'Room 205' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening in your classes today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activities</h2>
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  activity.type === 'grades' ? 'bg-blue-500' :
                  activity.type === 'attendance' ? 'bg-green-500' :
                  activity.type === 'student' ? 'bg-purple-500' :
                  'bg-orange-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">{activity.activity}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Classes */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Today's Schedule</h2>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {upcomingClasses.map((class_) => (
              <div key={class_.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{class_.subject}</p>
                  <p className="text-sm text-gray-500">Grade {class_.grade} • {class_.room}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{class_.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
            <Users className="w-6 h-6 text-blue-600 mb-2" />
            <h3 className="font-medium text-gray-900">Mark Attendance</h3>
            <p className="text-sm text-gray-600">Record student attendance for today</p>
          </button>
          
          <button className="p-4 text-left bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
            <BookOpen className="w-6 h-6 text-green-600 mb-2" />
            <h3 className="font-medium text-gray-900">Enter Grades</h3>
            <p className="text-sm text-gray-600">Add or update student grades</p>
          </button>
          
          <button className="p-4 text-left bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
            <Calendar className="w-6 h-6 text-purple-600 mb-2" />
            <h3 className="font-medium text-gray-900">View Schedule</h3>
            <p className="text-sm text-gray-600">Check your teaching schedule</p>
          </button>
        </div>
      </Card>
    </div>
  );
}