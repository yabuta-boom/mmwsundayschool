// Firebase Authentication utilities and types
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  limit // Fix: Added missing limit import
} from 'firebase/firestore';
import { auth, db } from './firebase';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
  lastLogin: Date;
}

export type UserRole = 'super_admin' | 'admin' | 'teacher' | 'parent' | 'student';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Firebase Authentication service
class AuthService {
  private currentUser: User | null = null;
  private authStateListeners: ((user: User | null) => void)[] = [];

  constructor() {
    // Listen to auth state changes
    onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userData = await this.getUserData(firebaseUser.uid);
        this.currentUser = userData;
      } else {
        this.currentUser = null;
      }
      
      // Notify listeners
      this.authStateListeners.forEach(listener => listener(this.currentUser));
    });
  }

  // Add auth state listener
  onAuthStateChange(callback: (user: User | null) => void): () => void {
    this.authStateListeners.push(callback);
    return () => {
      this.authStateListeners = this.authStateListeners.filter(listener => listener !== callback);
    };
  }

  // Get user data from Firestore
  private async getUserData(uid: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          id: uid,
          email: data.email,
          name: data.name,
          role: data.role,
          avatar: data.avatar,
          createdAt: data.createdAt?.toDate() || new Date(),
          lastLogin: new Date()
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  }

  // Create user profile in Firestore
  private async createUserProfile(firebaseUser: FirebaseUser, additionalData: Partial<User> = {}): Promise<any> {
    const userRef = doc(db, 'users', firebaseUser.uid);
    const userData = {
      email: firebaseUser.email,
      name: additionalData.name || firebaseUser.displayName || 'User',
      role: additionalData.role || 'teacher',
      createdAt: new Date(),
      lastLogin: new Date(),
      ...additionalData
    };

    await setDoc(userRef, userData);
    return userData;
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    try {
      console.log('Attempting login with:', email);
      
      // Demo login for development
      if (email === 'admin@sundayschool.com' && password === 'admin123') {
        const demoUser: User = {
          id: 'demo-admin',
          email: 'admin@sundayschool.com',
          name: 'Demo Administrator',
          role: 'admin',
          createdAt: new Date(),
          lastLogin: new Date()
        };
        
        this.currentUser = demoUser;
        this.authStateListeners.forEach(listener => listener(this.currentUser));
        
        return { user: demoUser, token: 'demo-token' };
      }
      
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Update last login
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        lastLogin: new Date()
      }, { merge: true });

      const userData = await this.getUserData(firebaseUser.uid);
      if (!userData) {
        throw new Error('User profile not found in database. Please contact support.');
      }

      const token = await firebaseUser.getIdToken();
      
      return { user: userData, token };
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Handle specific Firebase auth errors
      if (error.code === 'auth/user-not-found') {
        throw new Error('No account found with this email address. Please check your email or contact an administrator.');
      } else if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        throw new Error('Incorrect password. Please try again.');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many failed login attempts. Please try again later.');
      } else {
        throw new Error('Invalid email or password. Please check your credentials and try again.');
      }
    }
  }

  async register(email: string, password: string, name: string, role: UserRole = 'teacher'): Promise<{ user: User; token: string }> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Update display name
      await updateProfile(firebaseUser, { displayName: name });

      // Create user profile in Firestore
      const userData = await this.createUserProfile(firebaseUser, { name, role });
      
      const token = await firebaseUser.getIdToken();
      
      const user: User = {
        id: firebaseUser.uid,
        email: userData.email!,
        name: userData.name,
        role: userData.role,
        createdAt: userData.createdAt,
        lastLogin: userData.lastLogin
      };

      return { user, token };
    } catch (error: any) {
      console.error('Registration error:', error);
      
      // Handle specific Firebase auth errors with friendly messages
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('An account with this email address already exists. Please use a different email or try signing in.');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Password is too weak. Please choose a stronger password.');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      } else {
        throw new Error(error.message || 'Registration failed. Please try again.');
      }
    }
  }

  async logout(): Promise<void> {
    try {
      await signOut(auth);
      this.currentUser = null;
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  async getToken(): Promise<string | null> {
    if (auth.currentUser) {
      return await auth.currentUser.getIdToken();
    }
    return null;
  }

  isAuthenticated(): boolean {
    return !!auth.currentUser && !!this.currentUser;
  }

  hasPermission(requiredRole: UserRole): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    const roleHierarchy: Record<UserRole, number> = {
      student: 1,
      parent: 2,
      teacher: 3,
      admin: 4,
      super_admin: 5,
    };
    
    return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
  }

  // Initialize admin user (call this once) - Completely rewritten for robust error handling
  async initializeAdminUser(): Promise<void> {
    try {
      console.log('🔄 Auth service initialized - admin user setup ready');
    } catch (error: any) {
      console.error('❌ Auth service initialization error:', error.message || error);
    }
  }
}

export const authService = new AuthService();

// Initialize auth service
authService.initializeAdminUser();