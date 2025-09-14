import React, { useState } from 'react';
import { Save, Plus, Edit, Trash2, Users, Calendar, BookOpen, Shield, Database, Bell } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { getAvailableEthiopianYears } from '../lib/ethiopian-calendar';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [grades, setGrades] = useState([
    'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'
  ]);
  const [teachers, setTeachers] = useState([
    { id: '1', name: 'Teacher Sarah', email: 'sarah@church.com', role: 'Teacher', grades: ['Grade 5', 'Grade 6'] },
    { id: '2', name: 'Teacher David', email: 'david@church.com', role: 'Teacher', grades: ['Grade 3', 'Grade 4'] },
    { id: '3', name: 'Teacher Michael', email: 'michael@church.com', role: 'Admin', grades: ['All Grades'] },
  ]);
  const [newGrade, setNewGrade] = useState('');
  const [newYear, setNewYear] = useState('');

  const availableYears = getAvailableEthiopianYears();

  const tabs = [
    { id: 'general', name: 'General', icon: BookOpen },
    { id: 'users', name: 'Users & Roles', icon: Users },
    { id: 'academic', name: 'Academic Setup', icon: Calendar },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'backup', name: 'Backup & Data', icon: Database },
    { id: 'notifications', name: 'Notifications', icon: Bell },
  ];

  const addGrade = () => {
    if (newGrade && !grades.includes(newGrade)) {
      setGrades([...grades, newGrade]);
      setNewGrade('');
    }
  };

  const removeGrade = (grade: string) => {
    setGrades(grades.filter(g => g !== grade));
  };

  const GeneralSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>School Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">School Name</label>
            <Input defaultValue="St. Michael Sunday School" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Church Name</label>
            <Input defaultValue="St. Michael Ethiopian Orthodox Church" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
            <Input defaultValue="Addis Ababa, Ethiopia" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Contact Phone</label>
            <Input defaultValue="+251911234567" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <Input defaultValue="info@stmichael.church" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Default Language</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="en">English</option>
              <option value="am">Amharic (አማርኛ)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Time Zone</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="Africa/Addis_Ababa">East Africa Time (EAT)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date Format</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="ethiopian">Ethiopian Calendar</option>
              <option value="gregorian">Gregorian Calendar</option>
              <option value="both">Both Calendars</option>
            </select>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const UsersSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Teachers & Staff</CardTitle>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Role</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Assigned Grades</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher) => (
                  <tr key={teacher.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-medium text-gray-900">{teacher.name}</td>
                    <td className="py-3 px-4 text-gray-600">{teacher.email}</td>
                    <td className="py-3 px-4">
                      <Badge variant={teacher.role === 'Admin' ? 'default' : 'secondary'}>
                        {teacher.role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {teacher.grades.join(', ')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-1">
                        <Button size="sm" variant="outline">
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const AcademicSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Grade Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Enter new grade (e.g., Grade 9)"
                value={newGrade}
                onChange={(e) => setNewGrade(e.target.value)}
                className="flex-1"
              />
              <Button onClick={addGrade}>Add Grade</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {grades.map((grade) => (
                <div key={grade} className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-lg">
                  <span className="text-blue-900">{grade}</span>
                  <button
                    onClick={() => removeGrade(grade)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Academic Years (Ethiopian Calendar)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Enter new year (e.g., 2025)"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                className="flex-1"
              />
              <Button>Add Year</Button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {availableYears.map((year) => (
                <div key={year} className="bg-green-50 px-3 py-2 rounded-lg text-center">
                  <span className="text-green-900">{year} E.C.</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assessment Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Grading Scale</label>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span>A: Excellent</span>
                <span>90-100%</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span>B: Good</span>
                <span>80-89%</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span>C: Satisfactory</span>
                <span>70-79%</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span>D: Needs Improvement</span>
                <span>60-69%</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span>F: Unsatisfactory</span>
                <span>Below 60%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const SecuritySettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Password Policy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Require minimum 8 characters</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Require uppercase and lowercase letters</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Require at least one number</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Require special characters</span>
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
              <option value="480">8 hours</option>
            </select>
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Enable automatic logout on inactivity</span>
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const BackupSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Backup Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Automatic Backup</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>
          <div className="flex gap-2">
            <Button className="flex-1">Create Backup Now</Button>
            <Button variant="outline" className="flex-1">Restore from Backup</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Export</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline">Export Students</Button>
            <Button variant="outline">Export Attendance</Button>
            <Button variant="outline">Export Marks</Button>
            <Button variant="outline">Export Teaching Plans</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const NotificationSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Email Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">Low attendance alerts</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-sm">New student enrollment</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Weekly attendance reports</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Monthly performance reports</span>
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SMS Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">SMS Provider</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="disabled">Disabled</option>
              <option value="twilio">Twilio</option>
              <option value="local">Local Provider</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Send absence notifications to parents</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Send low grade alerts</span>
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general': return <GeneralSettings />;
      case 'users': return <UsersSettings />;
      case 'academic': return <AcademicSettings />;
      case 'security': return <SecuritySettings />;
      case 'backup': return <BackupSettings />;
      case 'notifications': return <NotificationSettings />;
      default: return <GeneralSettings />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Configure system preferences and manage data</p>
        </div>
        <Button>
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-64 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="font-medium">{tab.name}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}