export type Language = 'ar' | 'en';

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  coverUrl: string;
  downloadUrl?: string; // Simulated link
  genre: string;
}

export interface Quote {
  id: string;
  text: string;
  author: string;
  category: 'quote' | 'phrase' | 'thought';
}

export interface AppContent {
  books: Book[];
  quotes: Quote[];
}

export interface AuthState {
  isAuthenticated: boolean;
}