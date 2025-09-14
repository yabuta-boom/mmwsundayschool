import React, { useState } from 'react';
import { Plus, Search, Download, User, Phone, MapPin, Edit, Eye, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { getAvailableEthiopianYears, getCurrentEthiopianDate, formatEthiopianDate } from '../lib/ethiopian-calendar';
import toast from 'react-hot-toast';

interface Student {
  id: string;
  fullName: string;
  sex: 'Male' | 'Female';
  birthDate: { year: number; month: number; day: number };
  age: number;
  grade: string;
  fatherName: string;
  fatherPhone: string;
  motherName: string;
  motherPhone: string;
  schoolName: string;
  address: {
    city: string;
    subcity: string;
    wereda: string;
    houseNumber: string;
  };
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  medicalNotes: string;
  photo?: string;
  enrollmentYear: number;
  status: 'Active' | 'Inactive' | 'Graduated';
}

const mockStudents: Student[] = [
  {
    id: '1',
    fullName: 'Abel Tesfaye Bekele',
    sex: 'Male',
    birthDate: { year: 2006, month: 3, day: 15 },
    age: 17,
    grade: 'Grade 5',
    fatherName: 'Tesfaye Bekele Hailu',
    fatherPhone: '+251911234567',
    motherName: 'Almaz Girma Tadesse',
    motherPhone: '+251922345678',
    schoolName: 'Addis Ababa Elementary School',
    address: {
      city: 'Addis Ababa',
      subcity: 'Bole',
      wereda: '03',
      houseNumber: '1234'
    },
    emergencyContact: {
      name: 'Meseret Bekele',
      phone: '+251933456789',
      relationship: 'Aunt'
    },
    medicalNotes: 'No known allergies',
    enrollmentYear: 2018,
    status: 'Active'
  },
  {
    id: '2',
    fullName: 'Bethel Girma Alemu',
    sex: 'Female',
    birthDate: { year: 2007, month: 7, day: 22 },
    age: 16,
    grade: 'Grade 5',
    fatherName: 'Girma Alemu Desta',
    fatherPhone: '+251944567890',
    motherName: 'Hanan Tadesse Wolde',
    motherPhone: '+251955678901',
    schoolName: 'St. Mary Elementary School',
    address: {
      city: 'Addis Ababa',
      subcity: 'Kirkos',
      wereda: '08',
      houseNumber: '5678'
    },
    emergencyContact: {
      name: 'Dawit Alemu',
      phone: '+251966789012',
      relationship: 'Uncle'
    },
    medicalNotes: 'Asthma - has inhaler',
    enrollmentYear: 2019,
    status: 'Active'
  },
  {
    id: '3',
    fullName: 'Caleb Meseret Haile',
    sex: 'Male',
    birthDate: { year: 2006, month: 11, day: 8 },
    age: 17,
    grade: 'Grade 5',
    fatherName: 'Meseret Haile Mariam',
    fatherPhone: '+251977890123',
    motherName: 'Tigist Kebede Wolde',
    motherPhone: '+251988901234',
    schoolName: 'Hope Academy',
    address: {
      city: 'Addis Ababa',
      subcity: 'Yeka',
      wereda: '12',
      houseNumber: '9012'
    },
    emergencyContact: {
      name: 'Solomon Haile',
      phone: '+251999012345',
      relationship: 'Grandfather'
    },
    medicalNotes: 'Excellent health',
    enrollmentYear: 2018,
    status: 'Active'
  }
];

const grades = ['All Grades', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'];

export function StudentsPage() {
  const availableYears = getAvailableEthiopianYears();
  const currentEthYear = getCurrentEthiopianDate().year;
  
  const [selectedYear, setSelectedYear] = useState(currentEthYear.toString());
  const [selectedGrade, setSelectedGrade] = useState('All Grades');
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudentData, setNewStudentData] = useState({
    fullName: '',
    sex: 'Male' as 'Male' | 'Female',
    birthDate: { year: 2010, month: 1, day: 1 },
    grade: 'Grade 1',
    fatherName: '',
    fatherPhone: '',
    motherName: '',
    motherPhone: '',
    schoolName: '',
    address: {
      city: 'Addis Ababa',
      subcity: '',
      wereda: '',
      houseNumber: ''
    },
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    },
    medicalNotes: ''
  });

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         student.fatherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         student.motherName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGrade = selectedGrade === 'All Grades' || student.grade === selectedGrade;
    return matchesSearch && matchesGrade;
  });

  const studentStats = {
    total: students.length,
    active: students.filter(s => s.status === 'Active').length,
    male: students.filter(s => s.sex === 'Male').length,
    female: students.filter(s => s.sex === 'Female').length,
  };

  const calculateAge = (birthDate: { year: number; month: number; day: number }): number => {
    const currentEthDate = getCurrentEthiopianDate();
    let age = currentEthDate.year - birthDate.year;
    
    if (currentEthDate.month < birthDate.month || 
        (currentEthDate.month === birthDate.month && currentEthDate.day < birthDate.day)) {
      age--;
    }
    
    return age;
  };

  const addNewStudent = () => {
    if (!newStudentData.fullName.trim()) {
      toast.error('Please enter student name');
      return;
    }
    
    if (!newStudentData.fatherName.trim() || !newStudentData.fatherPhone.trim()) {
      toast.error('Please enter father information');
      return;
    }

    const newStudent: Student = {
      id: Date.now().toString(),
      fullName: newStudentData.fullName.trim(),
      sex: newStudentData.sex,
      birthDate: newStudentData.birthDate,
      age: calculateAge(newStudentData.birthDate),
      grade: newStudentData.grade,
      fatherName: newStudentData.fatherName.trim(),
      fatherPhone: newStudentData.fatherPhone.trim(),
      motherName: newStudentData.motherName.trim(),
      motherPhone: newStudentData.motherPhone.trim(),
      schoolName: newStudentData.schoolName.trim(),
      address: newStudentData.address,
      emergencyContact: newStudentData.emergencyContact,
      medicalNotes: newStudentData.medicalNotes,
      enrollmentYear: getCurrentEthiopianDate().year,
      status: 'Active'
    };

    setStudents(prev => [...prev, newStudent]);
    setShowAddModal(false);
    setNewStudentData({
      fullName: '',
      sex: 'Male',
      birthDate: { year: 2010, month: 1, day: 1 },
      grade: 'Grade 1',
      fatherName: '',
      fatherPhone: '',
      motherName: '',
      motherPhone: '',
      schoolName: '',
      address: {
        city: 'Addis Ababa',
        subcity: '',
        wereda: '',
        houseNumber: ''
      },
      emergencyContact: {
        name: '',
        phone: '',
        relationship: ''
      },
      medicalNotes: ''
    });
    toast.success('Student added successfully!');
  };

  const AddStudentModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Add New Student</h2>
            <Button variant="ghost" onClick={() => setShowAddModal(false)}>×</Button>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <Input
                  value={newStudentData.fullName}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Enter full name..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sex</label>
                <select
                  value={newStudentData.sex}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, sex: e.target.value as 'Male' | 'Female' }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Grade</label>
                <select
                  value={newStudentData.grade}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, grade: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {grades.filter(g => g !== 'All Grades').map(grade => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">School Name</label>
                <Input
                  value={newStudentData.schoolName}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, schoolName: e.target.value }))}
                  placeholder="Enter school name..."
                />
              </div>
            </div>
          </div>

          {/* Parent Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Parent Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Father Name *</label>
                <Input
                  value={newStudentData.fatherName}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, fatherName: e.target.value }))}
                  placeholder="Enter father's name..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Father Phone *</label>
                <Input
                  value={newStudentData.fatherPhone}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, fatherPhone: e.target.value }))}
                  placeholder="+251911234567"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mother Name</label>
                <Input
                  value={newStudentData.motherName}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, motherName: e.target.value }))}
                  placeholder="Enter mother's name..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mother Phone</label>
                <Input
                  value={newStudentData.motherPhone}
                  onChange={(e) => setNewStudentData(prev => ({ ...prev, motherPhone: e.target.value }))}
                  placeholder="+251922345678"
                />
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <Input
                  value={newStudentData.address.city}
                  onChange={(e) => setNewStudentData(prev => ({ 
                    ...prev, 
                    address: { ...prev.address, city: e.target.value }
                  }))}
                  placeholder="Addis Ababa"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subcity</label>
                <Input
                  value={newStudentData.address.subcity}
                  onChange={(e) => setNewStudentData(prev => ({ 
                    ...prev, 
                    address: { ...prev.address, subcity: e.target.value }
                  }))}
                  placeholder="Bole"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Wereda</label>
                <Input
                  value={newStudentData.address.wereda}
                  onChange={(e) => setNewStudentData(prev => ({ 
                    ...prev, 
                    address: { ...prev.address, wereda: e.target.value }
                  }))}
                  placeholder="03"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">House Number</label>
                <Input
                  value={newStudentData.address.houseNumber}
                  onChange={(e) => setNewStudentData(prev => ({ 
                    ...prev, 
                    address: { ...prev.address, houseNumber: e.target.value }
                  }))}
                  placeholder="1234"
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Emergency Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <Input
                  value={newStudentData.emergencyContact.name}
                  onChange={(e) => setNewStudentData(prev => ({ 
                    ...prev, 
                    emergencyContact: { ...prev.emergencyContact, name: e.target.value }
                  }))}
                  placeholder="Emergency contact name..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <Input
                  value={newStudentData.emergencyContact.phone}
                  onChange={(e) => setNewStudentData(prev => ({ 
                    ...prev, 
                    emergencyContact: { ...prev.emergencyContact, phone: e.target.value }
                  }))}
                  placeholder="+251933456789"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Relationship</label>
                <Input
                  value={newStudentData.emergencyContact.relationship}
                  onChange={(e) => setNewStudentData(prev => ({ 
                    ...prev, 
                    emergencyContact: { ...prev.emergencyContact, relationship: e.target.value }
                  }))}
                  placeholder="Aunt, Uncle, etc."
                />
              </div>
            </div>
          </div>

          {/* Medical Notes */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Medical Notes</h3>
            <textarea
              value={newStudentData.medicalNotes}
              onChange={(e) => setNewStudentData(prev => ({ ...prev, medicalNotes: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Any medical conditions, allergies, or special notes..."
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={addNewStudent} className="flex-1">
              <Plus className="w-4 h-4 mr-2" />
              Add Student
            </Button>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  const StudentDetailModal = ({ student, onClose }: { student: Student; onClose: () => void }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Student Profile</h2>
            <Button variant="ghost" onClick={onClose}>×</Button>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <div className="w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-16 h-16 text-blue-600" />
              </div>
              <div className="text-center">
                <Badge variant={student.status === 'Active' ? 'success' : 'secondary'}>
                  {student.status}
                </Badge>
              </div>
            </div>
            
            <div className="md:col-span-2 space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Personal Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Full Name</label>
                    <p className="text-gray-900">{student.fullName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Sex</label>
                    <p className="text-gray-900">{student.sex}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Birth Date</label>
                    <p className="text-gray-900">{formatEthiopianDate(student.birthDate)} E.C.</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Age</label>
                    <p className="text-gray-900">{calculateAge(student.birthDate)} years</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Current Grade</label>
                    <p className="text-gray-900">{student.grade}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">School</label>
                    <p className="text-gray-900">{student.schoolName}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Parent Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Parent Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h4 className="font-medium text-gray-700">Father</h4>
                <p className="text-gray-900">{student.fatherName}</p>
                <p className="text-blue-600 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  {student.fatherPhone}
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-gray-700">Mother</h4>
                <p className="text-gray-900">{student.motherName}</p>
                <p className="text-blue-600 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  {student.motherPhone}
                </p>
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Address</h3>
            <div className="flex items-start gap-2">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-gray-900">
                  House No. {student.address.houseNumber}, Wereda {student.address.wereda}
                </p>
                <p className="text-gray-600">
                  {student.address.subcity}, {student.address.city}
                </p>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Emergency Contact</h3>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="font-medium text-gray-900">{student.emergencyContact.name}</p>
              <p className="text-gray-600">{student.emergencyContact.relationship}</p>
              <p className="text-red-600 flex items-center gap-2">
                <Phone className="w-4 h-4" />
                {student.emergencyContact.phone}
              </p>
            </div>
          </div>

          {/* Medical Notes */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Medical Notes</h3>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="text-gray-900">{student.medicalNotes}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Student Files</h1>
          <p className="text-gray-600">Manage student profiles and records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export List
          </Button>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Student
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Academic Year (Ethiopian Calendar)
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {availableYears.map(year => (
                  <option key={year} value={year}>{year} E.C.</option>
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
                Search Students
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by name..."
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
              <User className="w-8 h-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Total Students</p>
                <p className="text-2xl font-bold text-gray-900">{studentStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <User className="w-8 h-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">{studentStats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <User className="w-8 h-8 text-blue-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Male</p>
                <p className="text-2xl font-bold text-gray-900">{studentStats.male}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <User className="w-8 h-8 text-pink-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Female</p>
                <p className="text-2xl font-bold text-gray-900">{studentStats.female}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Students Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.map((student) => (
          <Card key={student.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-blue-600" />
                </div>
                <Badge variant={student.status === 'Active' ? 'success' : 'secondary'}>
                  {student.status}
                </Badge>
              </div>
              
              <h3 className="font-semibold text-gray-900 mb-2">{student.fullName}</h3>
              <p className="text-sm text-gray-600 mb-1">{student.grade} • {student.sex}</p>
              <p className="text-sm text-gray-600 mb-3">Age: {calculateAge(student.birthDate)} years</p>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{student.fatherPhone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{student.address.subcity}, {student.address.city}</span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setSelectedStudent(student)}
                  className="flex-1"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </Button>
                <Button size="sm" variant="outline">
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <StudentDetailModal 
          student={selectedStudent} 
          onClose={() => setSelectedStudent(null)} 
        />
      )}

      {/* Add Student Modal Placeholder */}
      {showAddModal && (
        <AddStudentModal />
      )}
    </div>
  );
}