import { useState, useCallback } from 'react';

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  grade: number;
  isEditing?: boolean;
}

const initialStudents: Student[] = [
  // Grade 1 Students
  { id: '1', name: 'Abel Tesfaye', rollNumber: '001', grade: 1 },
  { id: '2', name: 'Bethel Girma', rollNumber: '002', grade: 1 },
  { id: '3', name: 'Caleb Meseret', rollNumber: '003', grade: 1 },
  { id: '4', name: 'Danait Haile', rollNumber: '004', grade: 1 },
  { id: '5', name: 'Elias Tadesse', rollNumber: '005', grade: 1 },
  
  // Grade 2 Students
  { id: '6', name: 'Feven Alemu', rollNumber: '006', grade: 2 },
  { id: '7', name: 'Gideon Bekele', rollNumber: '007', grade: 2 },
  { id: '8', name: 'Hanan Wolde', rollNumber: '008', grade: 2 },
  { id: '9', name: 'Isaac Desta', rollNumber: '009', grade: 2 },
  { id: '10', name: 'Jemima Kebede', rollNumber: '010', grade: 2 },
  
  // Grade 3 Students
  { id: '11', name: 'Kalkidan Mamo', rollNumber: '011', grade: 3 },
  { id: '12', name: 'Lidya Getachew', rollNumber: '012', grade: 3 },
  { id: '13', name: 'Mikael Teshome', rollNumber: '013', grade: 3 },
  { id: '14', name: 'Naomi Assefa', rollNumber: '014', grade: 3 },
  { id: '15', name: 'Olana Regassa', rollNumber: '015', grade: 3 },
  
  // Grade 4 Students
  { id: '16', name: 'Petros Mulugeta', rollNumber: '016', grade: 4 },
  { id: '17', name: 'Ruth Yohannes', rollNumber: '017', grade: 4 },
  { id: '18', name: 'Samuel Negash', rollNumber: '018', grade: 4 },
  { id: '19', name: 'Tigist Abebe', rollNumber: '019', grade: 4 },
  { id: '20', name: 'Yosef Lemma', rollNumber: '020', grade: 4 },
];

export function useStudentManagement() {
  const [students, setStudents] = useState<Student[]>(initialStudents);

  const addStudent = useCallback((name: string, grade: number) => {
    if (!name.trim()) return false;
    
    const maxRollNumber = Math.max(
      ...students
        .filter(s => s.grade === grade)
        .map(s => parseInt(s.rollNumber)),
      0
    );
    
    const newStudent: Student = {
      id: Date.now().toString(),
      name: name.trim(),
      rollNumber: String(maxRollNumber + 1).padStart(3, '0'),
      grade
    };
    
    setStudents(prev => [...prev, newStudent]);
    return true;
  }, [students]);

  const deleteStudent = useCallback((studentId: string) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
  }, []);

  const startEditingStudent = useCallback((studentId: string) => {
    setStudents(prev =>
      prev.map(student =>
        student.id === studentId ? { ...student, isEditing: true } : student
      )
    );
  }, []);

  const saveStudentName = useCallback((studentId: string, newName: string) => {
    if (!newName.trim()) return false;
    
    setStudents(prev =>
      prev.map(student =>
        student.id === studentId 
          ? { ...student, name: newName.trim(), isEditing: false }
          : student
      )
    );
    return true;
  }, []);

  const cancelEditingStudent = useCallback((studentId: string) => {
    setStudents(prev =>
      prev.map(student =>
        student.id === studentId ? { ...student, isEditing: false } : student
      )
    );
  }, []);

  const getFilteredStudents = useCallback((grade: number, searchQuery: string = '') => {
    return students.filter(student => {
      const matchesGrade = student.grade === grade;
      const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           student.rollNumber.includes(searchQuery);
      return matchesGrade && matchesSearch;
    });
  }, [students]);

  return {
    students,
    setStudents,
    addStudent,
    deleteStudent,
    startEditingStudent,
    saveStudentName,
    cancelEditingStudent,
    getFilteredStudents
  };
}