import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  grade: number;
  isEditing?: boolean;
}

interface StudentManagementProps {
  students: Student[];
  selectedGrade: number;
  onStudentsChange: (students: Student[]) => void;
  onAddStudent?: () => void;
  showAddButton?: boolean;
}

export function StudentManagement({
  students,
  selectedGrade,
  onStudentsChange,
  onAddStudent,
  showAddButton = true
}: StudentManagementProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');

  const addStudent = () => {
    if (!newStudentName.trim()) return;
    
    const maxRollNumber = Math.max(
      ...students
        .filter(s => s.grade === selectedGrade)
        .map(s => parseInt(s.rollNumber)),
      0
    );
    
    const newStudent: Student = {
      id: Date.now().toString(),
      name: newStudentName.trim(),
      rollNumber: String(maxRollNumber + 1).padStart(3, '0'),
      grade: selectedGrade
    };
    
    onStudentsChange([...students, newStudent]);
    setNewStudentName('');
    setShowAddModal(false);
  };

  const deleteStudent = (studentId: string) => {
    if (confirm('Are you sure you want to delete this student? This will remove all their data.')) {
      onStudentsChange(students.filter(s => s.id !== studentId));
    }
  };

  const startEditingStudent = (studentId: string) => {
    onStudentsChange(
      students.map(student =>
        student.id === studentId ? { ...student, isEditing: true } : student
      )
    );
  };

  const saveStudentName = (studentId: string, newName: string) => {
    if (!newName.trim()) return;
    
    onStudentsChange(
      students.map(student =>
        student.id === studentId 
          ? { ...student, name: newName.trim(), isEditing: false }
          : student
      )
    );
  };

  const cancelEditingStudent = (studentId: string) => {
    onStudentsChange(
      students.map(student =>
        student.id === studentId ? { ...student, isEditing: false } : student
      )
    );
  };

  const StudentEditControls = ({ student }: { student: Student }) => {
    if (student.isEditing) {
      return (
        <div className="flex items-center gap-2">
          <Input
            defaultValue={student.name}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                saveStudentName(student.id, e.currentTarget.value);
              } else if (e.key === 'Escape') {
                cancelEditingStudent(student.id);
              }
            }}
            className="w-48"
            autoFocus
          />
          <Button
            size="sm"
            onClick={(e) => {
              const input = e.currentTarget.parentElement?.querySelector('input');
              if (input) saveStudentName(student.id, input.value);
            }}
          >
            <Save className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => cancelEditingStudent(student.id)}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2">
        <span className="font-medium text-gray-900">{student.name}</span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => startEditingStudent(student.id)}
        >
          <Edit2 className="w-3 h-3" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => deleteStudent(student.id)}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    );
  };

  const AddStudentModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Add New Student to Grade {selectedGrade}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Student Name</label>
            <Input
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              placeholder="Enter student name..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') addStudent();
                if (e.key === 'Escape') setShowAddModal(false);
              }}
              autoFocus
            />
          </div>
        </div>
        <div className="flex gap-2 mt-6">
          <Button onClick={addStudent} className="flex-1" disabled={!newStudentName.trim()}>
            <Plus className="w-4 h-4 mr-2" />
            Add Student
          </Button>
          <Button variant="outline" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {showAddButton && (
        <Button onClick={onAddStudent || (() => setShowAddModal(true))} variant="outline">
          <Plus className="w-4 h-4 mr-2" />
          Add Student
        </Button>
      )}
      
      {showAddModal && <AddStudentModal />}
    </>
  );
}

// Export the StudentEditControls component separately for use in other components
export function StudentEditControls({ student, onSave, onCancel, onEdit, onDelete }: {
  student: Student;
  onSave: (id: string, name: string) => void;
  onCancel: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (student.isEditing) {
    return (
      <div className="flex items-center gap-2">
        <Input
          defaultValue={student.name}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onSave(student.id, e.currentTarget.value);
            } else if (e.key === 'Escape') {
              onCancel(student.id);
            }
          }}
          className="w-48"
          autoFocus
        />
        <Button
          size="sm"
          onClick={(e) => {
            const input = e.currentTarget.parentElement?.querySelector('input');
            if (input) onSave(student.id, input.value);
          }}
        >
          <Save className="w-3 h-3" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onCancel(student.id)}
        >
          <X className="w-3 h-3" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="font-medium text-gray-900">{student.name}</span>
      <Button
        size="sm"
        variant="outline"
        onClick={() => onEdit(student.id)}
      >
        <Edit2 className="w-3 h-3" />
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => onDelete(student.id)}
        className="text-red-600 hover:text-red-700 hover:bg-red-50"
      >
        <Trash2 className="w-3 h-3" />
      </Button>
    </div>
  );
}