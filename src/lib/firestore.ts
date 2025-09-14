// Firestore database operations
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { EthiopianDate } from './ethiopian-calendar';

// Student interface for Firestore
export interface FirestoreStudent {
  id?: string;
  fullName: string;
  sex: 'Male' | 'Female';
  birthDate: EthiopianDate;
  age: number;
  grade: string;
  rollNumber: string;
  rollNumber: string;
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
  photo?: string; // Cloudinary URL
  photoPublicId?: string; // Cloudinary public ID for deletion
  enrollmentYear: number;
  status: 'Active' | 'Inactive' | 'Graduated';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Attendance record interface
export interface FirestoreAttendance {
  id?: string;
  studentId: string;
  date: EthiopianDate;
  grade: string;
  present: boolean;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Marks record interface
export interface FirestoreMarks {
  id?: string;
  studentId: string;
  year: number;
  month?: number; // undefined for yearly marks
  grade: string;
  marks: {
    quiz1: number | null;
    quiz2: number | null;
    midterm: number | null;
    final: number | null;
    behavior: number | null;
  };
  total: number;
  grade_letter: string;
  rank?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Teaching plan interface
export interface FirestoreTeachingPlan {
  id?: string;
  date: EthiopianDate;
  grade: string;
  topic: string;
  teacher: string;
  resources: string[];
  status: 'Planned' | 'In Progress' | 'Completed';
  notes: string;
  objectives: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Memory item interface
export interface FirestoreMemory {
  id?: string;
  title: string;
  description: string;
  type: 'photo' | 'video';
  url: string; // Cloudinary URL
  publicId: string; // Cloudinary public ID
  thumbnail?: string; // Cloudinary thumbnail URL for videos
  year: number;
  grade: string;
  uploadDate: Timestamp;
  tags: string[];
  size: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Generic Firestore service class
class FirestoreService {
  // Test connection to Firestore
  async testConnection(): Promise<boolean> {
    try {
      const testDoc = doc(db, 'test', 'connection');
      await updateDoc(testDoc, {
        lastTest: serverTimestamp()
      }).catch(async () => {
        // If document doesn't exist, create it
        await addDoc(collection(db, 'test'), {
          lastTest: serverTimestamp(),
          message: 'Firestore connection test'
        });
      });
      console.log('✅ Firestore connection successful');
      return true;
    } catch (error) {
      console.error('❌ Firestore connection failed:', error);
      return false;
    }
  }

  // Students operations
  async addStudent(student: Omit<FirestoreStudent, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const now = Timestamp.now();
      const docRef = await addDoc(collection(db, 'students'), {
        ...student,
        createdAt: now,
        updatedAt: now
      });
      console.log('✅ Student added to Firestore:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error adding student to Firestore:', error);
      throw error;
    }
  }

  async updateStudent(id: string, updates: Partial<FirestoreStudent>): Promise<void> {
    try {
      await updateDoc(doc(db, 'students', id), {
        ...updates,
        updatedAt: Timestamp.now()
      });
      console.log('✅ Student updated in Firestore:', id);
    } catch (error) {
      console.error('❌ Error updating student in Firestore:', error);
      throw error;
    }
  }

  async deleteStudent(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'students', id));
      console.log('✅ Student deleted from Firestore:', id);
    } catch (error) {
      console.error('❌ Error deleting student from Firestore:', error);
      throw error;
    }
  }

  async getStudent(id: string): Promise<FirestoreStudent | null> {
    try {
      const docSnap = await getDoc(doc(db, 'students', id));
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as FirestoreStudent;
      }
      return null;
    } catch (error) {
      console.error('❌ Error getting student from Firestore:', error);
      throw error;
    }
  }

  async getStudentsByGrade(grade: string): Promise<FirestoreStudent[]> {
    try {
      const q = query(
        collection(db, 'students'),
        where('grade', '==', grade),
        where('status', '==', 'Active'),
        orderBy('rollNumber')
      );
      const querySnapshot = await getDocs(q);
      const students = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirestoreStudent));
      console.log(`✅ Retrieved ${students.length} students for grade ${grade}`);
      return students;
    } catch (error) {
      console.error('❌ Error getting students by grade from Firestore:', error);
      throw error;
    }
  }

  async getAllStudents(): Promise<FirestoreStudent[]> {
    try {
      const q = query(collection(db, 'students'), orderBy('grade'), orderBy('rollNumber'));
      const querySnapshot = await getDocs(q);
      const students = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirestoreStudent));
      console.log(`✅ Retrieved ${students.length} total students`);
      return students;
    } catch (error) {
      console.error('❌ Error getting all students from Firestore:', error);
      throw error;
    }
  }

  // Attendance operations
  async markAttendance(attendance: Omit<FirestoreAttendance, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const now = Timestamp.now();
      
      // Check if attendance already exists for this student and date
      const q = query(
        collection(db, 'attendance'),
        where('studentId', '==', attendance.studentId),
        where('date.year', '==', attendance.date.year),
        where('date.month', '==', attendance.date.month),
        where('date.day', '==', attendance.date.day)
      );
      
      const existingAttendance = await getDocs(q);
      
      if (!existingAttendance.empty) {
        // Update existing attendance
        const docId = existingAttendance.docs[0].id;
        await updateDoc(doc(db, 'attendance', docId), {
          present: attendance.present,
          notes: attendance.notes,
          updatedAt: now
        });
        console.log('✅ Attendance updated in Firestore:', docId);
        return docId;
      } else {
        // Create new attendance record
        const docRef = await addDoc(collection(db, 'attendance'), {
          ...attendance,
          createdAt: now,
          updatedAt: now
        });
        console.log('✅ Attendance added to Firestore:', docRef.id);
        return docRef.id;
      }
    } catch (error) {
      console.error('❌ Error marking attendance in Firestore:', error);
      throw error;
    }
  }

  async getAttendanceByDate(date: EthiopianDate, grade: string): Promise<FirestoreAttendance[]> {
    const q = query(
      collection(db, 'attendance'),
      where('date.year', '==', date.year),
      where('date.month', '==', date.month),
      where('date.day', '==', date.day),
      where('grade', '==', grade)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirestoreAttendance));
  }

  async getStudentAttendance(studentId: string, year: number, month?: number): Promise<FirestoreAttendance[]> {
    let q = query(
      collection(db, 'attendance'),
      where('studentId', '==', studentId),
      where('date.year', '==', year)
    );

    if (month) {
      q = query(q, where('date.month', '==', month));
    }

    q = query(q, orderBy('date.day'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirestoreAttendance));
  }

  // Marks operations
  async saveMarks(marks: Omit<FirestoreMarks, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const now = Timestamp.now();
      
      // Check if marks already exist
      let q = query(
        collection(db, 'marks'),
        where('studentId', '==', marks.studentId),
        where('year', '==', marks.year),
        where('grade', '==', marks.grade)
      );

      if (marks.month) {
        q = query(q, where('month', '==', marks.month));
      } else {
        q = query(q, where('month', '==', null));
      }
      
      const existingMarks = await getDocs(q);
      
      if (!existingMarks.empty) {
        // Update existing marks
        const docId = existingMarks.docs[0].id;
        await updateDoc(doc(db, 'marks', docId), {
          ...marks,
          updatedAt: now
        });
        console.log('✅ Marks updated in Firestore:', docId);
        return docId;
      } else {
        // Create new marks record
        const docRef = await addDoc(collection(db, 'marks'), {
          ...marks,
          createdAt: now,
          updatedAt: now
        });
        console.log('✅ Marks added to Firestore:', docRef.id);
        return docRef.id;
      }
    } catch (error) {
      console.error('❌ Error saving marks to Firestore:', error);
      throw error;
    }
  }

  async getMarksByPeriod(year: number, grade: string, month?: number): Promise<FirestoreMarks[]> {
    let q = query(
      collection(db, 'marks'),
      where('year', '==', year),
      where('grade', '==', grade)
    );

    if (month) {
      q = query(q, where('month', '==', month));
    } else {
      q = query(q, where('month', '==', null));
    }

    q = query(q, orderBy('rank'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirestoreMarks));
  }

  // Teaching plans operations
  async addTeachingPlan(plan: Omit<FirestoreTeachingPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, 'teaching_plans'), {
      ...plan,
      createdAt: now,
      updatedAt: now
    });
    return docRef.id;
  }

  async updateTeachingPlan(id: string, updates: Partial<FirestoreTeachingPlan>): Promise<void> {
    await updateDoc(doc(db, 'teaching_plans', id), {
      ...updates,
      updatedAt: Timestamp.now()
    });
  }

  async deleteTeachingPlan(id: string): Promise<void> {
    await deleteDoc(doc(db, 'teaching_plans', id));
  }

  async getTeachingPlansByMonth(year: number, month: number, grade?: string): Promise<FirestoreTeachingPlan[]> {
    let q = query(
      collection(db, 'teaching_plans'),
      where('date.year', '==', year),
      where('date.month', '==', month)
    );

    if (grade && grade !== 'All Grades') {
      q = query(q, where('grade', '==', grade));
    }

    q = query(q, orderBy('date.day'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirestoreTeachingPlan));
  }

  // Memory operations
  async addMemory(memory: any): Promise<string> {
    try {
      console.log('Adding memory to Firestore:', memory);
      const now = Timestamp.now();
      const docRef = await addDoc(collection(db, 'memories'), {
        ...memory,
        uploadDate: memory.uploadDate instanceof Date ? Timestamp.fromDate(memory.uploadDate) : now,
        createdAt: now,
        updatedAt: now
      });
      console.log('✅ Memory added to Firestore:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error adding memory to Firestore:', error);
      throw error;
    }
  }

  async updateMemory(id: string, updates: Partial<FirestoreMemory>): Promise<void> {
    try {
      await updateDoc(doc(db, 'memories', id), {
        ...updates,
        updatedAt: Timestamp.now()
      });
      console.log('✅ Memory updated in Firestore:', id);
    } catch (error) {
      console.error('❌ Error updating memory in Firestore:', error);
      throw error;
    }
  }

  async deleteMemory(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'memories', id));
      console.log('✅ Memory deleted from Firestore:', id);
    } catch (error) {
      console.error('❌ Error deleting memory from Firestore:', error);
      throw error;
    }
  }

  async getMemories(filters?: {
    year?: number;
    grade?: string;
    type?: 'photo' | 'video';
  }): Promise<FirestoreMemory[]> {
    let q = query(collection(db, 'memories'));

    if (filters?.year) {
      q = query(q, where('year', '==', filters.year));
    }
    if (filters?.grade && filters.grade !== 'All Grades') {
      q = query(q, where('grade', '==', filters.grade));
    }
    if (filters?.type) {
      q = query(q, where('type', '==', filters.type));
    }

    q = query(q, orderBy('uploadDate', 'desc'));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirestoreMemory));
  }

  // Batch operations
  async batchMarkAttendance(attendanceRecords: Omit<FirestoreAttendance, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<void> {
    const batch = writeBatch(db);
    const now = Timestamp.now();

    for (const attendance of attendanceRecords) {
      const docRef = doc(collection(db, 'attendance'));
      batch.set(docRef, {
        ...attendance,
        createdAt: now,
        updatedAt: now
      });
    }

    await batch.commit();
  }

  // Real-time listeners
  onStudentsChange(grade: string, callback: (students: FirestoreStudent[]) => void) {
    try {
      const q = query(
        collection(db, 'students'),
        where('grade', '==', grade),
        where('status', '==', 'Active'),
        orderBy('rollNumber')
      );

      return onSnapshot(q, (snapshot) => {
        const students = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FirestoreStudent));
        console.log(`✅ Real-time update: ${students.length} students for grade ${grade}`);
        callback(students);
      }, (error) => {
        console.error('❌ Error in students real-time listener:', error);
      });
    } catch (error) {
      console.error('❌ Error setting up students listener:', error);
      throw error;
    }
  }

  // Initialize sample data (for testing)
  async initializeSampleData(): Promise<void> {
    try {
      console.log('🔄 Initializing sample data...');
      
      // Check if data already exists
      const studentsQuery = query(collection(db, 'students'), limit(1));
      const existingStudents = await getDocs(studentsQuery);
      
      if (!existingStudents.empty) {
        console.log('✅ Sample data already exists');
        return;
      }
      
      // Add sample students
      const sampleStudents = [
        {
          fullName: 'Abel Tesfaye Bekele',
          sex: 'Male' as const,
          birthDate: { year: 2006, month: 3, day: 15 },
          age: 17,
          grade: 'Grade 5',
          rollNumber: '001',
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
          status: 'Active' as const
        },
        {
          fullName: 'Bethel Girma Alemu',
          sex: 'Female' as const,
          birthDate: { year: 2007, month: 7, day: 22 },
          age: 16,
          grade: 'Grade 5',
          rollNumber: '002',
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
          status: 'Active' as const
        }
      ];
      
      for (const student of sampleStudents) {
        await this.addStudent(student);
      }
      
      console.log('✅ Sample data initialized successfully');
    } catch (error) {
      console.error('❌ Error initializing sample data:', error);
    }
  }
}

export const firestoreService = new FirestoreService();

// Test Firestore connection on initialization
firestoreService.testConnection().then(connected => {
  if (connected) {
    // Initialize sample data if needed
    firestoreService.initializeSampleData();
  }
});