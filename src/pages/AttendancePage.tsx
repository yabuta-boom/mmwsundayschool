import React, { useState, useEffect } from 'react';
import { Calendar, Users, Clock, CheckCircle, XCircle, Download, Plus } from 'lucide-react';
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
  formatEthiopianDate, 
  ETHIOPIAN_MONTHS,
  getEthiopianSundaysInMonth,
  EthiopianDate
} from '../lib/ethiopian-calendar';

interface AttendanceRecord {
  studentId: string;
  present: boolean | null;
}

interface DayAttendanceData {
  date: EthiopianDate;
  grade: number;
  records: AttendanceRecord[];
  lastUpdated: Date;
}

export function AttendancePage() {
  const [selectedYear, setSelectedYear] = useState(2018);
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [selectedGrade, setSelectedGrade] = useState(1);
  const [selectedSunday, setSelectedSunday] = useState<EthiopianDate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceData, setAttendanceData] = useState<Map<string, DayAttendanceData>>(new Map());
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);

  const {
    students,
    addStudent,
    deleteStudent,
    startEditingStudent,
    saveStudentName,
    cancelEditingStudent,
    getFilteredStudents
  } = useStudentManagement();

  // Get Sundays for the selected month and year
  const sundaysInMonth = getEthiopianSundaysInMonth(selectedYear, selectedMonth);

  // Set initial Sunday if none selected
  useEffect(() => {
    if (sundaysInMonth.length > 0 && !selectedSunday) {
      setSelectedSunday(sundaysInMonth[0]);
    }
  }, [sundaysInMonth, selectedSunday]);

  // Generate unique key for attendance data
  const getAttendanceKey = (date: EthiopianDate, grade: number): string => {
    return `${date.year}-${date.month}-${date.day}-grade-${grade}`;
  };

  // Get current day's attendance data
  const getCurrentDayData = (): DayAttendanceData | null => {
    if (!selectedSunday) return null;
    const key = getAttendanceKey(selectedSunday, selectedGrade);
    return attendanceData.get(key) || null;
  };

  // Get attendance status for a student on current day
  const getStudentAttendance = (studentId: string): boolean | null => {
    const dayData = getCurrentDayData();
    if (!dayData) return null;
    const record = dayData.records.find(r => r.studentId === studentId);
    return record?.present || null;
  };

  const filteredStudents = getFilteredStudents(selectedGrade, searchQuery);

  // Calculate statistics for current day
  const calculateStats = () => {
    const dayData = getCurrentDayData();
    const totalStudents = filteredStudents.length;
    
    if (!dayData) {
      return {
        total: totalStudents,
        present: 0,
        absent: 0,
        attendanceRate: 0
      };
    }

    const presentCount = filteredStudents.filter(student => {
      const record = dayData.records.find(r => r.studentId === student.id);
      return record?.present === true;
    }).length;

    const absentCount = filteredStudents.filter(student => {
      const record = dayData.records.find(r => r.studentId === student.id);
      return record?.present === false;
    }).length;

    return {
      total: totalStudents,
      present: presentCount,
      absent: absentCount,
      attendanceRate: totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0
    };
  };

  const stats = calculateStats();

  // Mark individual attendance
  const markAttendance = (studentId: string, present: boolean) => {
    if (!selectedSunday) return;

    const key = getAttendanceKey(selectedSunday, selectedGrade);
    const existingData = attendanceData.get(key);
    
    const updatedRecords = existingData?.records || [];
    const existingRecordIndex = updatedRecords.findIndex(r => r.studentId === studentId);
    
    if (existingRecordIndex >= 0) {
      updatedRecords[existingRecordIndex] = { studentId, present };
    } else {
      updatedRecords.push({ studentId, present });
    }

    const newDayData: DayAttendanceData = {
      date: selectedSunday,
      grade: selectedGrade,
      records: updatedRecords,
      lastUpdated: new Date()
    };

    setAttendanceData(prev => new Map(prev.set(key, newDayData)));
  };

  // Bulk attendance actions
  const markAllPresent = () => {
    if (!selectedSunday) return;

    const key = getAttendanceKey(selectedSunday, selectedGrade);
    const records: AttendanceRecord[] = filteredStudents.map(student => ({
      studentId: student.id,
      present: true
    }));

    const newDayData: DayAttendanceData = {
      date: selectedSunday,
      grade: selectedGrade,
      records,
      lastUpdated: new Date()
    };

    setAttendanceData(prev => new Map(prev.set(key, newDayData)));
  };

  const markAllAbsent = () => {
    if (!selectedSunday) return;

    const key = getAttendanceKey(selectedSunday, selectedGrade);
    const records: AttendanceRecord[] = filteredStudents.map(student => ({
      studentId: student.id,
      present: false
    }));

    const newDayData: DayAttendanceData = {
      date: selectedSunday,
      grade: selectedGrade,
      records,
      lastUpdated: new Date()
    };

    setAttendanceData(prev => new Map(prev.set(key, newDayData)));
  };

  const resetAttendance = () => {
    if (!selectedSunday) return;

    const key = getAttendanceKey(selectedSunday, selectedGrade);
    setAttendanceData(prev => {
      const newMap = new Map(prev);
      newMap.delete(key);
      return newMap;
    });
  };

  // Navigation functions
  const navigateMonth = (direction: 'prev' | 'next') => {
    setIsTransitioning(true);
    
    setTimeout(() => {
      let newMonth = selectedMonth + (direction === 'next' ? 1 : -1);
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
      setSelectedSunday(null); // Reset Sunday selection
      setIsTransitioning(false);
    }, 150);
  };

  const selectSunday = (sunday: EthiopianDate) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setSelectedSunday(sunday);
      setIsTransitioning(false);
    }, 150);
  };

  // Export attendance
  const exportAttendance = () => {
    if (!selectedSunday) return;

    const csvContent = [
      ['Date', 'Grade', 'Roll Number', 'Student Name', 'Status'].join(','),
      ...filteredStudents.map(student => [
        formatEthiopianDate(selectedSunday),
        `Grade ${selectedGrade}`,
        student.rollNumber,
        student.name,
        getStudentAttendance(student.id) === true ? 'Present' : 
        getStudentAttendance(student.id) === false ? 'Absent' : 'Not Marked'
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-grade-${selectedGrade}-${formatEthiopianDate(selectedSunday)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Prepare stats for StatsGrid
  const statsData = [
    {
      title: 'Total Students',
      value: stats.total,
      icon: Users,
      color: 'text-blue-500'
    },
    {
      title: 'Present',
      value: stats.present,
      icon: CheckCircle,
      color: 'text-green-500'
    },
    {
      title: 'Absent',
      value: stats.absent,
      icon: XCircle,
      color: 'text-red-500'
    },
    {
      title: 'Attendance Rate',
      value: `${stats.attendanceRate}%`,
      icon: Clock,
      color: 'text-orange-500'
    }
  ];

  const currentMonthName = ETHIOPIAN_MONTHS[selectedMonth - 1]?.name || 'Unknown';

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Attendance Management"
        description="Track student attendance on Sundays with Ethiopian calendar"
        icon={Calendar}
        actions={
          <Button variant="outline" onClick={exportAttendance} disabled={!selectedSunday}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        }
      />

      {/* Filters */}
      <FilterCard
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        selectedGrade={selectedGrade}
        searchQuery={searchQuery}
        onYearChange={(year) => {
          setSelectedYear(year);
          setSelectedSunday(null);
        }}
        onMonthChange={setSelectedMonth}
        onGradeChange={setSelectedGrade}
        onSearchChange={setSearchQuery}
        showMonthNavigation={true}
        onNavigateMonth={navigateMonth}
        isTransitioning={isTransitioning}
        additionalFilters={
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Sunday ({sundaysInMonth.length} Sundays available)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
              {sundaysInMonth.map((sunday, index) => (
                <button
                  key={`${sunday.year}-${sunday.month}-${sunday.day}`}
                  onClick={() => selectSunday(sunday)}
                  className={`p-3 text-center rounded-lg border transition-all ${
                    selectedSunday?.day === sunday.day && 
                    selectedSunday?.month === sunday.month &&
                    selectedSunday?.year === sunday.year
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300'
                  }`}
                >
                  <div className="text-sm font-medium">Sunday {index + 1}</div>
                  <div className="text-xs opacity-75">{sunday.day} {currentMonthName}</div>
                </button>
              ))}
            </div>
            
            {sundaysInMonth.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No Sundays found in {currentMonthName} {selectedYear} E.C.</p>
              </div>
            )}
          </div>
        }
      />

      {selectedSunday && (
        <>
          {/* Statistics Cards */}
          <StatsGrid stats={statsData} isTransitioning={isTransitioning} />

          {/* Current Day Info */}
          <InfoCard
            icon={Calendar}
            title={`${formatEthiopianDate(selectedSunday)} E.C.`}
            subtitle={`Grade ${selectedGrade} • ${stats.total} Students • ${stats.present} Present • ${stats.absent} Absent`}
            badge={{
              text: `${stats.attendanceRate}% Attendance`,
              variant: 'outline'
            }}
          />

          {/* Bulk Actions */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
                <div className="flex space-x-2">
                  <Button onClick={markAllPresent} className="bg-green-600 hover:bg-green-700">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark All Present
                  </Button>
                  <Button onClick={markAllAbsent} variant="outline" className="border-red-300 text-red-600 hover:bg-red-50">
                    <XCircle className="w-4 h-4 mr-2" />
                    Mark All Absent
                  </Button>
                  <Button onClick={resetAttendance} variant="outline">
                    Reset All
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Student List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Grade {selectedGrade} Students ({filteredStudents.length} students)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`space-y-3 transition-opacity duration-300 ${
                isTransitioning ? 'opacity-50' : 'opacity-100'
              }`}>
                {filteredStudents.map((student) => {
                  const attendance = getStudentAttendance(student.id);
                  
                  return (
                    <div key={student.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-semibold text-sm">{student.rollNumber}</span>
                        </div>
                        <div className="flex-1">
                          {student.isEditing ? (
                            <StudentEditControls
                              student={student}
                              onSave={saveStudentName}
                              onCancel={cancelEditingStudent}
                              onEdit={startEditingStudent}
                              onDelete={deleteStudent}
                            />
                          ) : (
                            <div>
                              <p className="font-medium text-gray-900">{student.name}</p>
                              <p className="text-sm text-gray-500">Roll No: {student.rollNumber}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {!student.isEditing && (
                          <>
                            <StudentEditControls
                              student={student}
                              onSave={saveStudentName}
                              onCancel={cancelEditingStudent}
                              onEdit={startEditingStudent}
                              onDelete={deleteStudent}
                            />
                          </>
                        )}
                        
                        <div className="flex items-center space-x-1">
                          <Button
                            onClick={() => markAttendance(student.id, true)}
                            size="sm"
                            className={`px-4 py-2 ${
                              attendance === true
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-gray-200 text-gray-700 hover:bg-green-100 hover:text-green-700'
                            }`}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Present
                          </Button>
                          <Button
                            onClick={() => markAttendance(student.id, false)}
                            size="sm"
                            className={`px-4 py-2 ${
                              attendance === false
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : 'bg-gray-200 text-gray-700 hover:bg-red-100 hover:text-red-700'
                            }`}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Absent
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredStudents.length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
                  <p className="text-gray-600 mb-4">
                    {searchQuery ? 'Try adjusting your search terms' : `No students in Grade ${selectedGrade}`}
                  </p>
                  <Button onClick={() => setShowAddStudent(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Student
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {!selectedSunday && sundaysInMonth.length > 0 && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-6">
            <p className="text-amber-800">
              Please select a Sunday from {currentMonthName} {selectedYear} E.C. to view and manage attendance.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}