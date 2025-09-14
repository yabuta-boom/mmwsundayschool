import React, { useState } from 'react';
import { Plus, Search, Download, BookOpen, Calendar, User, Edit, Trash2, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { EthiopianDatePicker } from '../components/ethiopian-calendar/EthiopianDatePicker';
import { 
  getAvailableEthiopianYears, 
  getCurrentEthiopianDate, 
  formatEthiopianDate,
  ETHIOPIAN_MONTHS,
  getEthiopianSundaysInMonth
} from '../lib/ethiopian-calendar';

interface TeachingPlan {
  id: string;
  date: { year: number; month: number; day: number };
  grade: string;
  topic: string;
  teacher: string;
  resources: string[];
  status: 'Planned' | 'In Progress' | 'Completed';
  notes: string;
  objectives: string[];
}

const mockTeachingPlans: TeachingPlan[] = [
  {
    id: '1',
    date: { year: 2018, month: 1, day: 1 },
    grade: 'Grade 5',
    topic: 'The Creation Story - Genesis 1:1-31',
    teacher: 'Teacher Sarah',
    resources: ['Bible', 'Creation Story Pictures', 'Activity Sheets'],
    status: 'Completed',
    notes: 'Students were very engaged with the visual aids',
    objectives: ['Understand God as Creator', 'Learn the order of creation', 'Appreciate God\'s creation']
  },
  {
    id: '2',
    date: { year: 2018, month: 1, day: 8 },
    grade: 'Grade 5',
    topic: 'Adam and Eve in the Garden - Genesis 2:4-25',
    teacher: 'Teacher Sarah',
    resources: ['Bible', 'Garden of Eden Map', 'Discussion Questions'],
    status: 'Completed',
    notes: 'Good discussion about responsibility and obedience',
    objectives: ['Learn about the first humans', 'Understand God\'s plan for humanity', 'Discuss obedience to God']
  },
  {
    id: '3',
    date: { year: 2018, month: 1, day: 15 },
    grade: 'Grade 5',
    topic: 'The Fall of Man - Genesis 3:1-24',
    teacher: 'Teacher Sarah',
    resources: ['Bible', 'Sin and Consequences Chart', 'Reflection Worksheets'],
    status: 'Planned',
    notes: '',
    objectives: ['Understand the concept of sin', 'Learn about consequences', 'Discuss God\'s love despite sin']
  },
  {
    id: '4',
    date: { year: 2018, month: 1, day: 22 },
    grade: 'Grade 5',
    topic: 'Cain and Abel - Genesis 4:1-16',
    teacher: 'Teacher David',
    resources: ['Bible', 'Character Study Sheets', 'Role Play Props'],
    status: 'Planned',
    notes: '',
    objectives: ['Learn about jealousy and anger', 'Understand acceptable worship', 'Discuss brotherly love']
  }
];

const grades = ['All Grades', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'];
const teachers = ['Teacher Sarah', 'Teacher David', 'Teacher Michael', 'Teacher Ruth', 'Teacher Daniel'];

export function TeachingPlansPage() {
  const availableYears = getAvailableEthiopianYears();
  const currentEthDate = getCurrentEthiopianDate();
  
  const [selectedYear, setSelectedYear] = useState(2018); // Start from 2018 E.C.
  const [selectedMonth, setSelectedMonth] = useState(1); // Meskerem
  const [selectedGrade, setSelectedGrade] = useState('Grade 5');
  const [searchQuery, setSearchQuery] = useState('');
  const [teachingPlans, setTeachingPlans] = useState<TeachingPlan[]>(mockTeachingPlans);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<TeachingPlan | null>(null);

  const filteredPlans = teachingPlans.filter(plan => {
    const matchesSearch = plan.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plan.teacher.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesYear = plan.date.year === selectedYear;
    const matchesMonth = plan.date.month === selectedMonth;
    const matchesGrade = selectedGrade === 'All Grades' || plan.grade === selectedGrade;
    return matchesSearch && matchesYear && matchesMonth && matchesGrade;
  });

  const planStats = {
    total: filteredPlans.length,
    completed: filteredPlans.filter(p => p.status === 'Completed').length,
    planned: filteredPlans.filter(p => p.status === 'Planned').length,
    inProgress: filteredPlans.filter(p => p.status === 'In Progress').length,
  };

  const updatePlanStatus = (planId: string, status: TeachingPlan['status']) => {
    setTeachingPlans(prev =>
      prev.map(plan =>
        plan.id === planId ? { ...plan, status } : plan
      )
    );
  };

  const currentMonthName = ETHIOPIAN_MONTHS[selectedMonth - 1]?.name || 'Unknown';
  const sundaysInMonth = getEthiopianSundaysInMonth(selectedYear, selectedMonth);

  const PlanDetailModal = ({ plan, onClose, onSave }: { 
    plan: TeachingPlan | null; 
    onClose: () => void;
    onSave: (plan: TeachingPlan) => void;
  }) => {
    const [formData, setFormData] = useState<TeachingPlan>(
      plan || {
        id: Date.now().toString(),
        date: { year: selectedYear, month: selectedMonth, day: 1 },
        grade: selectedGrade,
        topic: '',
        teacher: teachers[0],
        resources: [],
        status: 'Planned',
        notes: '',
        objectives: ['']
      }
    );

    const handleSave = () => {
      onSave(formData);
      onClose();
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">
                {plan ? 'Edit Teaching Plan' : 'Add Teaching Plan'}
              </h2>
              <Button variant="ghost" onClick={onClose}>×</Button>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <EthiopianDatePicker
                  value={formData.date}
                  onChange={(date) => setFormData(prev => ({ ...prev, date }))}
                  sundays={true}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade</label>
                <select
                  value={formData.grade}
                  onChange={(e) => setFormData(prev => ({ ...prev, grade: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {grades.filter(g => g !== 'All Grades').map(grade => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Topic</label>
              <Input
                value={formData.topic}
                onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                placeholder="Enter lesson topic..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Teacher</label>
              <select
                value={formData.teacher}
                onChange={(e) => setFormData(prev => ({ ...prev, teacher: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {teachers.map(teacher => (
                  <option key={teacher} value={teacher}>{teacher}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Learning Objectives</label>
              <div className="space-y-2">
                {formData.objectives.map((objective, index) => (
                  <Input
                    key={index}
                    value={objective}
                    onChange={(e) => {
                      const newObjectives = [...formData.objectives];
                      newObjectives[index] = e.target.value;
                      setFormData(prev => ({ ...prev, objectives: newObjectives }));
                    }}
                    placeholder={`Objective ${index + 1}...`}
                  />
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFormData(prev => ({ ...prev, objectives: [...prev.objectives, ''] }))}
                >
                  Add Objective
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Resources</label>
              <Input
                value={formData.resources.join(', ')}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  resources: e.target.value.split(',').map(r => r.trim()).filter(r => r) 
                }))}
                placeholder="Bible, Visual aids, Worksheets..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Additional notes or observations..."
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} className="flex-1">
                {plan ? 'Update Plan' : 'Create Plan'}
              </Button>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teaching Plans</h1>
          <p className="text-gray-600">Manage curriculum and lesson planning</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Plans
          </Button>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Plan
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Academic Year (Ethiopian Calendar)
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableYears.map(year => (
                  <option key={year} value={year}>{year} E.C.</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ethiopian Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {ETHIOPIAN_MONTHS.map((month, index) => (
                  <option key={index + 1} value={index + 1}>
                    {month.name} ({month.nameAmharic})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Grade
              </label>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {grades.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Plans
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search topics, teachers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Total Plans</p>
                <p className="text-2xl font-bold text-gray-900">{planStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{planStats.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Calendar className="w-8 h-8 text-yellow-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Planned</p>
                <p className="text-2xl font-bold text-gray-900">{planStats.planned}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <User className="w-8 h-8 text-purple-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">{planStats.inProgress}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Teaching Plans Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            Teaching Plans - {currentMonthName} {selectedYear} E.C. ({selectedGrade})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Topic</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Teacher</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Resources</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlans.map((plan) => (
                  <tr key={plan.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-900">
                      {formatEthiopianDate(plan.date)}
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{plan.topic}</p>
                        {plan.objectives.length > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            {plan.objectives.filter(obj => obj).length} objectives
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900">{plan.teacher}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {plan.resources.slice(0, 2).join(', ')}
                      {plan.resources.length > 2 && ` +${plan.resources.length - 2} more`}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge
                        variant={
                          plan.status === 'Completed' ? 'success' :
                          plan.status === 'In Progress' ? 'warning' : 'outline'
                        }
                      >
                        {plan.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingPlan(plan)}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        {plan.status !== 'Completed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updatePlanStatus(plan.id, 'Completed')}
                          >
                            <CheckCircle className="w-3 h-3" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                        >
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

      {/* Add/Edit Plan Modal */}
      {(showAddModal || editingPlan) && (
        <PlanDetailModal
          plan={editingPlan}
          onClose={() => {
            setShowAddModal(false);
            setEditingPlan(null);
          }}
          onSave={(plan) => {
            if (editingPlan) {
              setTeachingPlans(prev =>
                prev.map(p => p.id === plan.id ? plan : p)
              );
            } else {
              setTeachingPlans(prev => [...prev, plan]);
            }
          }}
        />
      )}
    </div>
  );
}