import React, { useState, useEffect } from 'react';
import { Download, BookOpen, TrendingUp, Award, Users, Calculator, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { PageHeader } from '../components/shared/PageHeader';
import { FilterCard } from '../components/shared/FilterCard';
import { StatsGrid } from '../components/shared/StatsGrid';
import { InfoCard } from '../components/shared/InfoCard';
import { StudentEditControls } from '../components/shared/StudentManagement';
import { useStudentManagement } from '../hooks/useStudentManagement';
import { 
  getAvailableEthiopianYears, 
  getCurrentEthiopianDate, 
  ETHIOPIAN_MONTHS
} from '../lib/ethiopian-calendar';

interface StudentMark {
  studentId: string;
  marks: {
    quiz1: number | null;
    quiz2: number | null;
    midterm: number | null;
    final: number | null;
    behavior: number | null;
  };
  total: number;
  grade: string;
  rank?: number;
}

interface MonthMarksData {
  year: number;
  month: number;
  grade: number;
  studentMarks: StudentMark[];
  lastUpdated: Date;
}

interface YearMarksData {
  year: number;
  grade: number;
  studentMarks: StudentMark[];
  lastUpdated: Date;
}

const markCategories = [
  { name: 'Quiz 1', key: 'quiz1', weight: 15, maxScore: 100 },
  { name: 'Quiz 2', key: 'quiz2', weight: 15, maxScore: 100 },
  { name: 'Midterm', key: 'midterm', weight: 25, maxScore: 100 },
  { name: 'Final', key: 'final', weight: 35, maxScore: 100 },
  { name: 'Behavior', key: 'behavior', weight: 10, maxScore: 100 },
];

export function MarksPage() {
  const [selectedYear, setSelectedYear] = useState(2018);
  const [selectedMonth, setSelectedMonth] = useState<number | 'year'>(1);
  const [selectedGrade, setSelectedGrade] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [monthMarksData, setMonthMarksData] = useState<Map<string, MonthMarksData>>(new Map());
  const [yearMarksData, setYearMarksData] = useState<Map<string, YearMarksData>>(new Map());
  const [isTransitioning, setIsTransitioning] = useState(false);

  const {
    students,
    addStudent,
    deleteStudent,
    startEditingStudent,
    saveStudentName,
    cancelEditingStudent,
    getFilteredStudents
  } = useStudentManagement();

  const filteredStudents = getFilteredStudents(selectedGrade, searchQuery);

  // Generate unique key for marks data
  const getMonthMarksKey = (year: number, month: number, grade: number): string => {
    return `${year}-${month}-grade-${grade}`;
  };

  const getYearMarksKey = (year: number, grade: number): string => {
    return `${year}-grade-${grade}`;
  };

  // Get current period's marks data
  const getCurrentMarksData = (): StudentMark[] => {
    if (selectedMonth === 'year') {
      const key = getYearMarksKey(selectedYear, selectedGrade);
      return yearMarksData.get(key)?.studentMarks || [];
    } else {
      const key = getMonthMarksKey(selectedYear, selectedMonth as number, selectedGrade);
      return monthMarksData.get(key)?.studentMarks || [];
    }
  };

  // Get student marks for current period
  const getStudentMarks = (studentId: string): StudentMark | null => {
    const currentMarks = getCurrentMarksData();
    return currentMarks.find(mark => mark.studentId === studentId) || null;
  };

  // Calculate grade from total score
  const calculateGrade = (total: number): string => {
    if (total >= 90) return 'A';
    if (total >= 85) return 'A-';
    if (total >= 80) return 'B+';
    if (total >= 75) return 'B';
    if (total >= 70) return 'B-';
    if (total >= 65) return 'C+';
    if (total >= 60) return 'C';
    if (total >= 55) return 'C-';
    if (total >= 50) return 'D';
    return 'F';
  };

  // Calculate total score from individual marks
  const calculateTotal = (marks: StudentMark['marks']): number => {
    let total = 0;
    let totalWeight = 0;
    
    markCategories.forEach(category => {
      const mark = marks[category.key as keyof typeof marks];
      if (typeof mark === 'number' && mark !== null) {
        total += (mark * category.weight) / 100;
        totalWeight += category.weight;
      }
    });
    
    return totalWeight > 0 ? (total * 100) / totalWeight : 0;
  };

  // Update student mark
  const updateStudentMark = (studentId: string, category: string, value: number | null) => {
    const key = selectedMonth === 'year' 
      ? getYearMarksKey(selectedYear, selectedGrade)
      : getMonthMarksKey(selectedYear, selectedMonth as number, selectedGrade);

    if (selectedMonth === 'year') {
      setYearMarksData(prev => {
        const existingData = prev.get(key);
        const existingMarks = existingData?.studentMarks || [];
        
        const studentMarkIndex = existingMarks.findIndex(mark => mark.studentId === studentId);
        let updatedMarks: StudentMark[];
        
        if (studentMarkIndex >= 0) {
          updatedMarks = [...existingMarks];
          updatedMarks[studentMarkIndex] = {
            ...updatedMarks[studentMarkIndex],
            marks: {
              ...updatedMarks[studentMarkIndex].marks,
              [category]: value
            }
          };
          
          // Recalculate total and grade
          const total = calculateTotal(updatedMarks[studentMarkIndex].marks);
          updatedMarks[studentMarkIndex].total = Math.round(total * 10) / 10;
          updatedMarks[studentMarkIndex].grade = calculateGrade(total);
        } else {
          const newMark: StudentMark = {
            studentId,
            marks: {
              quiz1: null,
              quiz2: null,
              midterm: null,
              final: null,
              behavior: null,
              [category]: value
            },
            total: 0,
            grade: 'F'
          };
          
          const total = calculateTotal(newMark.marks);
          newMark.total = Math.round(total * 10) / 10;
          newMark.grade = calculateGrade(total);
          
          updatedMarks = [...existingMarks, newMark];
        }
        
        // Calculate rankings
        const sortedMarks = [...updatedMarks].sort((a, b) => b.total - a.total);
        sortedMarks.forEach((mark, index) => {
          mark.rank = index + 1;
        });
        
        const newData: YearMarksData = {
          year: selectedYear,
          grade: selectedGrade,
          studentMarks: updatedMarks,
          lastUpdated: new Date()
        };
        
        return new Map(prev.set(key, newData));
      });
    } else {
      setMonthMarksData(prev => {
        const existingData = prev.get(key);
        const existingMarks = existingData?.studentMarks || [];
        
        const studentMarkIndex = existingMarks.findIndex(mark => mark.studentId === studentId);
        let updatedMarks: StudentMark[];
        
        if (studentMarkIndex >= 0) {
          updatedMarks = [...existingMarks];
          updatedMarks[studentMarkIndex] = {
            ...updatedMarks[studentMarkIndex],
            marks: {
              ...updatedMarks[studentMarkIndex].marks,
              [category]: value
            }
          };
          
          // Recalculate total and grade
          const total = calculateTotal(updatedMarks[studentMarkIndex].marks);
          updatedMarks[studentMarkIndex].total = Math.round(total * 10) / 10;
          updatedMarks[studentMarkIndex].grade = calculateGrade(total);
        } else {
          const newMark: StudentMark = {
            studentId,
            marks: {
              quiz1: null,
              quiz2: null,
              midterm: null,
              final: null,
              behavior: null,
              [category]: value
            },
            total: 0,
            grade: 'F'
          };
          
          const total = calculateTotal(newMark.marks);
          newMark.total = Math.round(total * 10) / 10;
          newMark.grade = calculateGrade(total);
          
          updatedMarks = [...existingMarks, newMark];
        }
        
        // Calculate rankings
        const sortedMarks = [...updatedMarks].sort((a, b) => b.total - a.total);
        sortedMarks.forEach((mark, index) => {
          mark.rank = index + 1;
        });
        
        const newData: MonthMarksData = {
          year: selectedYear,
          month: selectedMonth as number,
          grade: selectedGrade,
          studentMarks: updatedMarks,
          lastUpdated: new Date()
        };
        
        return new Map(prev.set(key, newData));
      });
    }
  };

  // Calculate statistics for current period
  const calculateStats = () => {
    const currentMarks = getCurrentMarksData();
    const totalStudents = filteredStudents.length;
    
    if (currentMarks.length === 0) {
      return {
        total: totalStudents,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
        gradeDistribution: { A: 0, B: 0, C: 0, D: 0, F: 0 },
        studentsWithMarks: 0
      };
    }

    const scores = currentMarks.map(mark => mark.total).filter(score => score > 0);
    const averageScore = scores.length > 0 ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
    const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
    const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;

    const gradeDistribution = {
      A: currentMarks.filter(mark => mark.grade.startsWith('A')).length,
      B: currentMarks.filter(mark => mark.grade.startsWith('B')).length,
      C: currentMarks.filter(mark => mark.grade.startsWith('C')).length,
      D: currentMarks.filter(mark => mark.grade === 'D').length,
      F: currentMarks.filter(mark => mark.grade === 'F').length,
    };

    return {
      total: totalStudents,
      averageScore: Math.round(averageScore * 10) / 10,
      highestScore,
      lowestScore,
      gradeDistribution,
      studentsWithMarks: currentMarks.length
    };
  };

  const stats = calculateStats();

  // Navigation functions
  const navigateMonth = (direction: 'prev' | 'next') => {
    if (selectedMonth === 'year') return;
    
    setIsTransitioning(true);
    
    setTimeout(() => {
      let newMonth = (selectedMonth as number) + (direction === 'next' ? 1 : -1);
      let newYear = selectedYear;

      if (newMonth > 13) {
        newMonth = 1;
        newYear++;
      } else if (newMonth < 1) {
        newMonth = 13;
        newYear--;
      }

      setSelectedMonth(newMonth);
      setSelectedYear(newYear);
      setIsTransitioning(false);
    }, 150);
  };

  // Export marks
  const exportMarks = () => {
    const periodName = selectedMonth === 'year' 
      ? `Year ${selectedYear} E.C.`
      : `${ETHIOPIAN_MONTHS[(selectedMonth as number) - 1]?.name} ${selectedYear} E.C.`;
    
    const csvContent = [
      ['Period', 'Grade', 'Roll Number', 'Student Name', 'Quiz 1', 'Quiz 2', 'Midterm', 'Final', 'Behavior', 'Total', 'Grade', 'Rank'].join(','),
      ...filteredStudents.map(student => {
        const marks = getStudentMarks(student.id);
        return [
          periodName,
          `Grade ${selectedGrade}`,
          student.rollNumber,
          student.name,
          marks?.marks.quiz1 || '',
          marks?.marks.quiz2 || '',
          marks?.marks.midterm || '',
          marks?.marks.final || '',
          marks?.marks.behavior || '',
          marks?.total || '',
          marks?.grade || '',
          marks?.rank || ''
        ].join(',');
      })
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marks-grade-${selectedGrade}-${periodName.replace(/\s+/g, '-').toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Get performance color
  const getPerformanceColor = (total: number): string => {
    if (total >= 85) return 'text-green-600 bg-green-50';
    if (total >= 70) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  // Calculate rankings for all students with marks
  const calculateRankings = () => {
    const key = selectedMonth === 'year' 
      ? getYearMarksKey(selectedYear, selectedGrade)
      : getMonthMarksKey(selectedYear, selectedMonth as number, selectedGrade);

    if (selectedMonth === 'year') {
      setYearMarksData(prev => {
        const existingData = prev.get(key);
        if (!existingData) {
          toast.error('No marks data found to calculate rankings');
          return prev;
        }

        // Sort by total score (descending) and assign ranks
        const sortedMarks = [...existingData.studentMarks]
          .filter(mark => mark.total > 0) // Only include students with marks
          .sort((a, b) => b.total - a.total);

        // Assign ranks (handle ties)
        let currentRank = 1;
        sortedMarks.forEach((mark, index) => {
          if (index > 0 && sortedMarks[index - 1].total !== mark.total) {
            currentRank = index + 1;
          }
          mark.rank = currentRank;
        });

        const updatedData = {
          ...existingData,
          studentMarks: existingData.studentMarks.map(mark => {
            const rankedMark = sortedMarks.find(sm => sm.studentId === mark.studentId);
            return rankedMark || mark;
          }),
          lastUpdated: new Date()
        };

        toast.success(`Rankings calculated for ${sortedMarks.length} students`);
        return new Map(prev.set(key, updatedData));
      });
    } else {
      setMonthMarksData(prev => {
        const existingData = prev.get(key);
        if (!existingData) {
          toast.error('No marks data found to calculate rankings');
          return prev;
        }

        // Sort by total score (descending) and assign ranks
        const sortedMarks = [...existingData.studentMarks]
          .filter(mark => mark.total > 0) // Only include students with marks
          .sort((a, b) => b.total - a.total);

        // Assign ranks (handle ties)
        let currentRank = 1;
        sortedMarks.forEach((mark, index) => {
          if (index > 0 && sortedMarks[index - 1].total !== mark.total) {
            currentRank = index + 1;
          }
          mark.rank = currentRank;
        });

        const updatedData = {
          ...existingData,
          studentMarks: existingData.studentMarks.map(mark => {
            const rankedMark = sortedMarks.find(sm => sm.studentId === mark.studentId);
            return rankedMark || mark;
          }),
          lastUpdated: new Date()
        };

        toast.success(`Rankings calculated for ${sortedMarks.length} students`);
        return new Map(prev.set(key, updatedData));
      });
    }
  };

  // Get top performers for display
  const getTopPerformers = () => {
    const currentMarks = getCurrentMarksData();
    return currentMarks
      .filter(mark => mark.total > 0 && mark.rank)
      .sort((a, b) => (a.rank || 999) - (b.rank || 999))
      .slice(0, 3)
      .map(mark => {
        const student = filteredStudents.find(s => s.id === mark.studentId);
        return {
          rank: mark.rank,
          name: student?.name || 'Unknown',
          total: mark.total,
          grade: mark.grade
        };
      });
  };

  // Prepare stats for StatsGrid
  const statsData = [
    {
      title: 'Total Students',
      value: stats.total,
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Average Score',
      value: `${stats.averageScore}%`,
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      title: 'Highest Score',
      value: `${stats.highestScore}%`,
      icon: Award,
      color: 'text-yellow-600'
    },
    {
      title: 'A Grades',
      value: stats.gradeDistribution.A,
      icon: BookOpen,
      color: 'text-purple-600'
    }
  ];

  const currentPeriodName = selectedMonth === 'year' 
    ? `Full Year ${selectedYear} E.C.`
    : `${ETHIOPIAN_MONTHS[(selectedMonth as number) - 1]?.name} ${selectedYear} E.C.`;

  // Additional filters for month/year selection
  const additionalFilters = (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Period
      </label>
      <select
        value={selectedMonth}
        onChange={(e) => setSelectedMonth(e.target.value === 'year' ? 'year' : parseInt(e.target.value))}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="year">Full Year</option>
        {ETHIOPIAN_MONTHS.map((month, index) => (
          <option key={index + 1} value={index + 1}>
            {month.name}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Mark List Management"
        description="Record and track student academic performance with Ethiopian calendar"
        icon={BookOpen}
        actions={
          <Button variant="outline" onClick={exportMarks}>
            <Download className="w-4 h-4 mr-2" />
            Export Marks
          </Button>
        }
      />

      {/* Filters */}
      <FilterCard
        selectedYear={selectedYear}
        selectedMonth={selectedMonth === 'year' ? undefined : selectedMonth as number}
        selectedGrade={selectedGrade}
        searchQuery={searchQuery}
        onYearChange={setSelectedYear}
        onMonthChange={selectedMonth !== 'year' ? setSelectedMonth : undefined}
        onGradeChange={setSelectedGrade}
        onSearchChange={setSearchQuery}
        showMonthNavigation={selectedMonth !== 'year'}
        onNavigateMonth={navigateMonth}
        isTransitioning={isTransitioning}
        additionalFilters={additionalFilters}
      />

      {/* Statistics Cards */}
      <StatsGrid stats={statsData} isTransitioning={isTransitioning} />

      {/* Current Period Info */}
      <InfoCard
        icon={FileText}
        title={currentPeriodName}
        subtitle={`Grade ${selectedGrade} • ${stats.total} Students • Average: ${stats.averageScore}% • A Grades: ${stats.gradeDistribution.A}`}
        badge={{
          text: `${stats.averageScore}% Class Average`,
          variant: 'outline'
        }}
      />

      {/* Assessment Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Categories & Weights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {markCategories.map(category => (
              <div key={category.key} className="text-center p-4 bg-blue-50 rounded-lg">
                <h3 className="font-medium text-blue-900">{category.name}</h3>
                <p className="text-2xl font-bold text-blue-600">{category.weight}%</p>
                <p className="text-sm text-gray-600">Max: {category.maxScore}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={calculateRankings}>
                <Calculator className="w-4 h-4 mr-2" />
                Calculate Rankings
              </Button>
            </div>
          </div>
          
          {/* Top Performers Display */}
          {getTopPerformers().length > 0 && (
            <div className="mt-4">
              <h3 className="text-md font-medium text-gray-900 mb-3">🏆 Top Performers</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {getTopPerformers().map((performer, index) => (
                  <div key={index} className={`p-4 rounded-lg border-2 ${
                    index === 0 ? 'border-yellow-300 bg-yellow-50' :
                    index === 1 ? 'border-gray-300 bg-gray-50' :
                    'border-orange-300 bg-orange-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">#{performer.rank}</p>
                        <p className="text-sm text-gray-700">{performer.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{performer.total}%</p>
                        <Badge variant={
                          performer.grade.startsWith('A') ? 'success' :
                          performer.grade.startsWith('B') ? 'default' : 'warning'
                        }>
                          {performer.grade}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Student Marks Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            Student Marks - Grade {selectedGrade} ({currentPeriodName})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`transition-opacity duration-300 ${
            isTransitioning ? 'opacity-50' : 'opacity-100'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Rank</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Roll No.</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Student Name</th>
                    {markCategories.map(category => (
                      <th key={category.key} className="text-center py-3 px-4 font-medium text-gray-700">
                        {category.name}
                        <br />
                        <span className="text-xs text-gray-500">({category.weight}%)</span>
                      </th>
                    ))}
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Total</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Grade</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => {
                    const studentMarks = getStudentMarks(student.id);
                    
                    return (
                      <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 text-center">
                          {studentMarks?.rank && (
                            <Badge variant="outline" className="text-xs">
                              #{studentMarks.rank}
                            </Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">{student.rollNumber}</td>
                        <td className="py-3 px-4">
                          {student.isEditing ? (
                            <StudentEditControls
                              student={student}
                              onSave={saveStudentName}
                              onCancel={cancelEditingStudent}
                              onEdit={startEditingStudent}
                              onDelete={deleteStudent}
                            />
                          ) : (
                            <StudentEditControls
                              student={student}
                              onSave={saveStudentName}
                              onCancel={cancelEditingStudent}
                              onEdit={startEditingStudent}
                              onDelete={deleteStudent}
                            />
                          )}
                        </td>
                        {markCategories.map(category => (
                          <td key={category.key} className="py-3 px-4 text-center">
                            <input
                              type="number"
                              min="0"
                              max={category.maxScore}
                              value={studentMarks?.marks[category.key as keyof typeof studentMarks.marks] || ''}
                              onChange={(e) => updateStudentMark(
                                student.id, 
                                category.key, 
                                e.target.value ? parseFloat(e.target.value) : null
                              )}
                              className="w-16 px-2 py-1 text-center border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="--"
                            />
                          </td>
                        ))}
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-1 rounded-full text-sm font-bold ${
                            getPerformanceColor(studentMarks?.total || 0)
                          }`}>
                            {studentMarks?.total ? `${studentMarks.total}%` : '--'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {studentMarks?.grade && (
                            <Badge
                              variant={
                                studentMarks.grade.startsWith('A') ? 'success' :
                                studentMarks.grade.startsWith('B') ? 'default' :
                                studentMarks.grade.startsWith('C') ? 'warning' :
                                'destructive'
                              }
                            >
                              {studentMarks.grade}
                            </Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex justify-center gap-1">
                            {!student.isEditing && (
                              <StudentEditControls
                                student={student}
                                onSave={saveStudentName}
                                onCancel={cancelEditingStudent}
                                onEdit={startEditingStudent}
                                onDelete={deleteStudent}
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredStudents.length === 0 && (
              <div className="text-center py-8">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
                <p className="text-gray-600 mb-4">
                  {searchQuery ? 'Try adjusting your search terms' : `No students in Grade ${selectedGrade}`}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}