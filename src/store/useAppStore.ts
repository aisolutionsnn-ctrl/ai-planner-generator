import { create } from 'zustand';

export type Page = 'home' | 'creator' | 'shop' | 'admin' | 'auth';

interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  type: string;
  price: number;
  currency: string;
  features: string[];
  icon: string | null;
  color: string | null;
  popular: boolean;
  active: boolean;
  orderCount: number;
}

interface PlannerData {
  id: string;
  title: string;
  type: string;
  description?: string | null;
  content: Record<string, unknown>;
  language: string;
  createdAt: string;
}

interface AppState {
  // Navigation
  currentPage: Page;
  setCurrentPage: (page: Page) => void;

  // Auth
  user: User | null;
  setUser: (user: User | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // Planner
  currentPlanner: PlannerData | null;
  setCurrentPlanner: (planner: PlannerData | null) => void;
  isGenerating: boolean;
  setIsGenerating: (generating: boolean) => void;

  // Products
  products: Product[];
  setProducts: (products: Product[]) => void;

  // Admin
  adminTab: 'dashboard' | 'products' | 'orders';
  setAdminTab: (tab: 'dashboard' | 'products' | 'orders') => void;

  // Auth modal
  authMode: 'login' | 'register';
  setAuthMode: (mode: 'login' | 'register') => void;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentPage: 'home',
  setCurrentPage: (page) => set({ currentPage: page }),

  user: null,
  setUser: (user) => set({ user }),
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  currentPlanner: null,
  setCurrentPlanner: (planner) => set({ currentPlanner: planner }),
  isGenerating: false,
  setIsGenerating: (generating) => set({ isGenerating: generating }),

  products: [],
  setProducts: (products) => set({ products }),

  adminTab: 'dashboard',
  setAdminTab: (tab) => set({ adminTab: tab }),

  authMode: 'login',
  setAuthMode: (mode) => set({ authMode: mode }),
  showAuthModal: false,
  setShowAuthModal: (show) => set({ showAuthModal: show }),
}));
