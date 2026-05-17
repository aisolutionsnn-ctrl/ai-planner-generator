'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Calendar,
  CalendarDays,
  Package,
  Menu,
  Sparkles,
  Target,
  Download,
  Check,
  Star,
  Users,
  FileText,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Zap,
  Brain,
  Palette,
  Shield,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import type { Product } from '@/store/useAppStore';

/* ─────────────────────── helpers ─────────────────────── */

const iconMap: Record<string, React.ReactNode> = {
  sun: <Sun className="h-6 w-6" />,
  calendar: <Calendar className="h-6 w-6" />,
  'calendar-days': <CalendarDays className="h-6 w-6" />,
  package: <Package className="h-6 w-6" />,
};

const typeColors: Record<string, string> = {
  daily: '#f59e0b',
  weekly: '#10b981',
  monthly: '#8b5cf6',
  bundle: '#ef4444',
};

/* ─────────────────────── NAVBAR ─────────────────────── */

function Navbar() {
  const {
    currentPage,
    setCurrentPage,
    user,
    setUser,
    setShowAuthModal,
    setAuthMode,
  } = useAppStore();

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth/me', { method: 'DELETE' });
      setUser(null);
      setCurrentPage('home');
      toast({ title: 'Odjavljeni', description: 'Uspešno ste se odjavili.' });
    } catch {
      toast({ title: 'Greška', description: 'Odjava nije uspela.', variant: 'destructive' });
    }
  }, [setUser, setCurrentPage]);

  const navLinks = [
    { key: 'home' as const, label: 'Početna' },
    { key: 'creator' as const, label: 'Kreator' },
    { key: 'shop' as const, label: 'Prodavnica' },
    ...(user?.role === 'admin' ? [{ key: 'admin' as const, label: 'Admin' }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={() => setCurrentPage('home')}
          className="flex items-center gap-2 text-xl font-bold tracking-tight"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-emerald-500 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="hidden sm:inline">AI Planer</span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Button
              key={link.key}
              variant={currentPage === link.key ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setCurrentPage(link.key)}
              className="text-sm"
            >
              {link.label}
            </Button>
          ))}
        </nav>

        {/* Auth area */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {user.name || user.email}
              </span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="mr-1 h-4 w-4" />
                <span className="hidden sm:inline">Odjava</span>
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={() => {
                setAuthMode('login');
                setShowAuthModal(true);
              }}
              className="bg-gradient-to-r from-amber-500 to-emerald-500 text-white hover:from-amber-600 hover:to-emerald-600"
            >
              Prijava
            </Button>
          )}

          {/* Mobile hamburger */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <SheetTitle className="mb-4 flex items-center gap-2 text-lg font-bold">
                <Sparkles className="h-5 w-5 text-amber-500" />
                AI Planer
              </SheetTitle>
              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Button
                    key={link.key}
                    variant={currentPage === link.key ? 'secondary' : 'ghost'}
                    className="justify-start"
                    onClick={() => setCurrentPage(link.key)}
                  >
                    {link.label}
                  </Button>
                ))}
                <Separator className="my-2" />
                {user ? (
                  <Button variant="ghost" className="justify-start" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Odjava ({user.name || user.email})
                  </Button>
                ) : (
                  <Button
                    className="justify-start bg-gradient-to-r from-amber-500 to-emerald-500 text-white"
                    onClick={() => {
                      setAuthMode('login');
                      setShowAuthModal(true);
                    }}
                  >
                    Prijava
                  </Button>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

/* ─────────────────────── AUTH MODAL ─────────────────────── */

function AuthModal() {
  const { showAuthModal, setShowAuthModal, authMode, setAuthMode, setUser } = useAppStore();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setEmail('');
    setName('');
    setPassword('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = authMode === 'login' ? { email, password } : { email, name, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Došlo je do greške');
        return;
      }

      setUser(data.user);
      setShowAuthModal(false);
      resetForm();
      toast({
        title: authMode === 'login' ? 'Dobrodošli!' : 'Nalog kreiran!',
        description: data.message,
      });
    } catch {
      setError('Greška pri povezivanju sa serverom');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            {authMode === 'login' ? 'Prijava' : 'Registracija'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {authMode === 'login'
              ? 'Prijavite se na svoj nalog'
              : 'Kreirajte novi nalog'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {authMode === 'register' && (
            <div className="space-y-2">
              <Label htmlFor="auth-name">Ime</Label>
              <Input
                id="auth-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vaše ime"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@primer.com"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="auth-password">Lozinka</Label>
            <Input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>

          {error && (
            <p className="text-center text-sm text-destructive">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-amber-500 to-emerald-500 text-white hover:from-amber-600 hover:to-emerald-600"
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {authMode === 'login' ? 'Prijavi se' : 'Registruj se'}
          </Button>
        </form>

        <div className="text-center text-sm text-muted-foreground">
          {authMode === 'login' ? (
            <>
              Nemate nalog?{' '}
              <button
                className="font-medium text-amber-600 hover:underline"
                onClick={() => {
                  setAuthMode('register');
                  resetForm();
                }}
              >
                Registrujte se
              </button>
            </>
          ) : (
            <>
              Već imate nalog?{' '}
              <button
                className="font-medium text-amber-600 hover:underline"
                onClick={() => {
                  setAuthMode('login');
                  resetForm();
                }}
              >
                Prijavite se
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ─────────────────────── HOME PAGE ─────────────────────── */

function HomePage() {
  const { setCurrentPage } = useAppStore();

  const features = [
    {
      icon: <Brain className="h-8 w-8 text-amber-500" />,
      title: 'AI Generacija',
      description: 'Veštačka inteligencija kreira personalizovane planere prilagođene vašim potrebama.',
    },
    {
      icon: <Palette className="h-8 w-8 text-emerald-500" />,
      title: 'Više Tipova',
      description: 'Dnevni, nedeljni i mesečni planeri sa strukturisanim sadržajem za svaki stil života.',
    },
    {
      icon: <Download className="h-8 w-8 text-violet-500" />,
      title: 'PDF Export',
      description: 'Preuzmite svoj planer kao PDF i koristite ga offline, u štampanom formatu.',
    },
    {
      icon: <Shield className="h-8 w-8 text-rose-500" />,
      title: 'Bezbedan Nalog',
      description: 'Vaši planeri su bezbedno sačuvani i dostupni sa bilo kog uređaja.',
    },
  ];

  const stats = [
    { value: '10,000+', label: 'Korisnika' },
    { value: '50,000+', label: 'Planera' },
    { value: '99%', label: 'Zadovoljstvo' },
    { value: '24/7', label: 'Dostupnost' },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-emerald-50">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmNTllMGIiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnYtMmgtNHYyaC0ydjRoLTJ2Mmg0djJoMnYtMmgydi0yaDJ2LTRoLTR2MnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <Badge className="mb-4 bg-amber-100 text-amber-700 hover:bg-amber-100">
              <Sparkles className="mr-1 h-3 w-3" /> Napajano veštačkom inteligencijom
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              AI Planer{' '}
              <span className="bg-gradient-to-r from-amber-500 to-emerald-500 bg-clip-text text-transparent">
                Generator
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 sm:text-xl">
              Kreirajte personalizovane dnevne, nedeljne i mesečne planere uz pomoć veštačke inteligencije.
              Organizujte svoj život, postavite ciljeve i povećajte produktivnost.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button
                size="lg"
                onClick={() => setCurrentPage('creator')}
                className="bg-gradient-to-r from-amber-500 to-emerald-500 px-8 text-white shadow-lg shadow-amber-500/25 hover:from-amber-600 hover:to-emerald-600"
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Kreiraj Planer
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setCurrentPage('shop')}
                className="px-8"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Prodavnica
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Zašto AI Planer Generator?
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Napredna tehnologija za savršenu organizaciju vašeg vremena
            </p>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card className="h-full border-none shadow-md transition-shadow hover:shadow-lg">
                  <CardHeader>
                    <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-xl bg-gray-50">
                      {feature.icon}
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gradient-to-r from-amber-500 to-emerald-500 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="text-center"
              >
                <p className="text-3xl font-extrabold text-white sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-sm font-medium text-white/80">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial / CTA */}
      <section className="bg-gray-50 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="h-5 w-5 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <blockquote className="mt-6 text-xl font-medium text-gray-900 sm:text-2xl">
            &ldquo;AI Planer Generator je potpuno promenio način na koji organizujem svoje vreme.
            Personalizovani planeri su tačno ono što mi je trebalo!&rdquo;
          </blockquote>
          <p className="mt-4 text-gray-600">— Jelena M., Preduzetnica</p>
          <Button
            size="lg"
            onClick={() => setCurrentPage('creator')}
            className="mt-8 bg-gradient-to-r from-amber-500 to-emerald-500 px-8 text-white hover:from-amber-600 hover:to-emerald-600"
          >
            Započni sada <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2 font-bold text-gray-900">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-emerald-500 text-white">
                <Sparkles className="h-3 w-3" />
              </div>
              AI Planer Generator
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <button onClick={() => setCurrentPage('home')} className="hover:text-foreground">Početna</button>
              <button onClick={() => setCurrentPage('creator')} className="hover:text-foreground">Kreator</button>
              <button onClick={() => setCurrentPage('shop')} className="hover:text-foreground">Prodavnica</button>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} AI Planer Generator
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ─────────────────────── CREATOR PAGE ─────────────────────── */

function PlannerPreview({ content, type }: { content: Record<string, unknown>; type: string }) {
  const color = typeColors[type] || '#6b7280';

  const renderDaily = () => {
    const data = content as Record<string, unknown>;
    return (
      <div className="space-y-6">
        {data.priorities && (
          <div>
            <h3 className="mb-2 flex items-center gap-2 text-lg font-bold" style={{ color }}>
              <Target className="h-5 w-5" /> Prioriteti
            </h3>
            <ul className="space-y-1">
              {(data.priorities as string[]).map((p: string, i: number) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 flex-shrink-0" style={{ color }} /> {p}
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.morningRoutine && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>🌅 Jutarnja rutina</h3>
            <div className="space-y-1">
              {(data.morningRoutine as Array<Record<string, string>>).map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className="font-semibold" style={{ color, minWidth: 60 }}>{item.time}</span>
                  <span>{item.activity || item.task}</span>
                  {item.duration && <span className="text-muted-foreground">({item.duration})</span>}
                </div>
              ))}
            </div>
          </div>
        )}
        {data.focusBlocks && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>💼 Fokus blokovi</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {(data.focusBlocks as Array<Record<string, string>>).map((item, i) => (
                <div key={i} className="rounded-lg border-l-4 bg-gray-50 p-3" style={{ borderColor: color }}>
                  <p className="text-sm font-semibold" style={{ color }}>{item.time || item.task}</p>
                  <p className="text-xs text-muted-foreground">{item.task || item.duration}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {data.meals && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>🍎 Obroci</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {(data.meals as Array<Record<string, string>>).map((item, i) => (
                <div key={i} className="rounded-lg border-l-4 bg-gray-50 p-3" style={{ borderColor: color }}>
                  <p className="text-sm font-semibold" style={{ color }}>{item.time} - {item.meal}</p>
                  <p className="text-xs text-muted-foreground">{item.suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {data.exercise && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>🏃 Vežbanje</h3>
            <div className="rounded-lg border-l-4 bg-gray-50 p-3" style={{ borderColor: color }}>
              <p className="text-sm font-semibold" style={{ color }}>
                {(data.exercise as Record<string, string>).time}
              </p>
              <p className="text-xs text-muted-foreground">
                {(data.exercise as Record<string, string>).type} • {(data.exercise as Record<string, string>).duration}
              </p>
            </div>
          </div>
        )}
        {data.breaks && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>☕ Pauze</h3>
            {(data.breaks as Array<Record<string, string>>).map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 flex-shrink-0" style={{ color }} /> {item.activity} ({item.duration})
              </div>
            ))}
          </div>
        )}
        {data.eveningRoutine && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>🌙 Večernja rutina</h3>
            {(data.eveningRoutine as Array<Record<string, string>>).map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="font-semibold" style={{ color, minWidth: 60 }}>{item.time}</span>
                <span>{item.activity}</span>
              </div>
            ))}
          </div>
        )}
        {data.reflection && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>🤔 Refleksija</h3>
            <ul className="space-y-1">
              {(data.reflection as string[]).map((q: string, i: number) => (
                <li key={i} className="text-sm text-gray-700">• {q}</li>
              ))}
            </ul>
          </div>
        )}
        {data.affirmation && (
          <div
            className="rounded-xl bg-gradient-to-r from-amber-50 to-emerald-50 p-4 text-center italic"
            style={{ color }}
          >
            &ldquo;{data.affirmation as string}&rdquo;
          </div>
        )}
      </div>
    );
  };

  const renderWeekly = () => {
    const data = content as Record<string, unknown>;
    return (
      <div className="space-y-6">
        {data.weekGoal && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>🎯 Cilj nedelje</h3>
            <p className="font-semibold">{data.weekGoal as string}</p>
          </div>
        )}
        {data.weeklyPriorities && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>📋 Nedeljni prioriteti</h3>
            <ul className="space-y-1">
              {(data.weeklyPriorities as string[]).map((p: string, i: number) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 flex-shrink-0" style={{ color }} /> {p}
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.dailyOverview && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>📅 Pregled dana</h3>
            <div className="space-y-3">
              {(data.dailyOverview as Array<Record<string, unknown>>).map((day, i) => (
                <div key={i} className="rounded-lg border-l-4 bg-gray-50 p-3" style={{ borderColor: color }}>
                  <p className="font-semibold" style={{ color }}>{day.day as string} — {day.theme as string}</p>
                  <p className="text-xs text-muted-foreground">Fokus: {day.focus as string}</p>
                  <ul className="mt-1 space-y-0.5">
                    {(day.mainTasks as string[] || []).map((t: string, j: number) => (
                      <li key={j} className="text-sm">• {t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
        {data.habits && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>✅ Navike za praćenje</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {(data.habits as Array<Record<string, unknown>>).map((h, i) => (
                <div key={i} className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm font-semibold">{h.name as string}</p>
                  <p className="text-xs text-muted-foreground">Cilj: {h.target as number} dana</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {data.selfCare && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>🧘 Briga o sebi</h3>
            <ul className="space-y-1">
              {(data.selfCare as string[]).map((s: string, i: number) => (
                <li key={i} className="text-sm">• {s}</li>
              ))}
            </ul>
          </div>
        )}
        {data.affirmation && (
          <div
            className="rounded-xl bg-gradient-to-r from-amber-50 to-emerald-50 p-4 text-center italic"
            style={{ color }}
          >
            &ldquo;{data.affirmation as string}&rdquo;
          </div>
        )}
      </div>
    );
  };

  const renderMonthly = () => {
    const data = content as Record<string, unknown>;
    return (
      <div className="space-y-6">
        {data.monthGoal && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>🎯 Cilj meseca</h3>
            <p className="font-semibold">{data.monthGoal as string}</p>
          </div>
        )}
        {data.monthlyPriorities && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>📋 Mesečni prioriteti</h3>
            <ul className="space-y-1">
              {(data.monthlyPriorities as string[]).map((p: string, i: number) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 flex-shrink-0" style={{ color }} /> {p}
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.weeklyBreakdown && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>📅 Pregled po nedeljama</h3>
            <div className="space-y-3">
              {(data.weeklyBreakdown as Array<Record<string, unknown>>).map((week, i) => (
                <div key={i} className="rounded-lg border-l-4 bg-gray-50 p-3" style={{ borderColor: color }}>
                  <p className="font-semibold" style={{ color }}>{week.week as string} — {week.theme as string}</p>
                  <p className="text-xs text-muted-foreground">Milestone: {week.milestone as string}</p>
                  <ul className="mt-1 space-y-0.5">
                    {(week.keyTasks as string[] || []).map((t: string, j: number) => (
                      <li key={j} className="text-sm">• {t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
        {data.habitsToBuild && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>✅ Navike za izgradnju</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {(data.habitsToBuild as Array<Record<string, string>>).map((h, i) => (
                <div key={i} className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm font-semibold">{h.name}</p>
                  <p className="text-xs text-muted-foreground">{h.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {data.financialGoals && (
          <div>
            <h3 className="mb-2 text-lg font-bold" style={{ color }}>💰 Finansijski ciljevi</h3>
            <ul className="space-y-1">
              {(data.financialGoals as string[]).map((f: string, i: number) => (
                <li key={i} className="text-sm">• {f}</li>
              ))}
            </ul>
          </div>
        )}
        {data.affirmation && (
          <div
            className="rounded-xl bg-gradient-to-r from-amber-50 to-emerald-50 p-4 text-center italic"
            style={{ color }}
          >
            &ldquo;{data.affirmation as string}&rdquo;
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-xl border bg-white p-4 sm:p-6">
      {type === 'daily' && renderDaily()}
      {type === 'weekly' && renderWeekly()}
      {type === 'monthly' && renderMonthly()}
      {!['daily', 'weekly', 'monthly'].includes(type) && (
        <pre className="overflow-auto text-xs">{JSON.stringify(content, null, 2)}</pre>
      )}
    </div>
  );
}

function CreatorPage() {
  const { currentPlanner, setCurrentPlanner, isGenerating, setIsGenerating } = useAppStore();
  const [type, setType] = useState('daily');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [preferences, setPreferences] = useState('');
  const [language, setLanguage] = useState('sr');

  const handleGenerate = async () => {
    setIsGenerating(true);
    setCurrentPlanner(null);
    try {
      const res = await fetch('/api/planner/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, title: title || undefined, description: description || undefined, preferences: preferences || undefined, language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Greška pri generisanju');
      setCurrentPlanner(data.planner);
      toast({ title: 'Planer generisan!', description: 'Vaš AI planer je uspešno kreiran.' });
    } catch (err) {
      toast({ title: 'Greška', description: err instanceof Error ? err.message : 'Generisanje nije uspelo', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!currentPlanner) return;
    try {
      const res = await fetch('/api/planner/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plannerId: currentPlanner.id,
          content: currentPlanner.content,
          title: currentPlanner.title,
          type: currentPlanner.type,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'PDF greška');
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(data.html);
        win.document.close();
        setTimeout(() => win.print(), 500);
      }
      toast({ title: 'PDF spreman', description: 'Izaberite Sačuvaj kao PDF u pregledaču.' });
    } catch (err) {
      toast({ title: 'Greška', description: err instanceof Error ? err.message : 'Preuzimanje PDF-a nije uspelo', variant: 'destructive' });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Kreiraj Planer</h1>
          <p className="mt-2 text-gray-600">Generiši personalizovani planer uz pomoć AI</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Form */}
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" /> Podešavanja
              </CardTitle>
              <CardDescription>Prilagodite svoj planer</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Tip planera</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">☀️ Dnevni planer</SelectItem>
                    <SelectItem value="weekly">📅 Nedeljni planer</SelectItem>
                    <SelectItem value="monthly">🗓️ Mesečni planer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="planner-title">Naslov</Label>
                <Input
                  id="planner-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="npr. Moj produktivni dan"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="planner-desc">Opis</Label>
                <Textarea
                  id="planner-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Opišite šta želite da postignete..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="planner-pref">Preferencije</Label>
                <Input
                  id="planner-pref"
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  placeholder="npr. rad od kuće, jog ujutru..."
                />
              </div>

              <div className="space-y-2">
                <Label>Jezik</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sr">🇷🇸 Srpski</SelectItem>
                    <SelectItem value="en">🇬🇧 English</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                className="w-full bg-gradient-to-r from-amber-500 to-emerald-500 text-white hover:from-amber-600 hover:to-emerald-600"
                onClick={handleGenerate}
                disabled={isGenerating}
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generišem...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" /> Generiši Planer
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Preview */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Pregled</h2>
              {currentPlanner && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
                    <Download className="mr-1 h-4 w-4" /> PDF
                  </Button>
                </div>
              )}
            </div>

            {isGenerating ? (
              <Card className="flex h-64 items-center justify-center border-none shadow-lg">
                <div className="text-center">
                  <Loader2 className="mx-auto h-10 w-10 animate-spin text-amber-500" />
                  <p className="mt-4 text-sm text-muted-foreground">AI generiše vaš planer...</p>
                  <Progress className="mx-auto mt-2 w-48" value={66} />
                </div>
              </Card>
            ) : currentPlanner ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="mb-3 flex items-center gap-2">
                  <Badge
                    style={{ backgroundColor: typeColors[currentPlanner.type] || '#6b7280', color: '#fff' }}
                  >
                    {currentPlanner.type === 'daily' ? 'Dnevni' : currentPlanner.type === 'weekly' ? 'Nedeljni' : 'Mesečni'}
                  </Badge>
                  <span className="font-semibold">{currentPlanner.title}</span>
                </div>
                <PlannerPreview content={currentPlanner.content} type={currentPlanner.type} />
              </motion.div>
            ) : (
              <Card className="flex h-64 items-center justify-center border-none shadow-lg">
                <div className="text-center text-muted-foreground">
                  <FileText className="mx-auto h-12 w-12 opacity-30" />
                  <p className="mt-2">Izaberite opcije i generišite planer</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────── SHOP PAGE ─────────────────────── */

function ShopPage() {
  const { products, setProducts, user, setShowAuthModal, setAuthMode } = useAppStore();
  const [purchaseProduct, setPurchaseProduct] = useState<Product | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [orderLoading, setOrderLoading] = useState(false);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        if (data.products) setProducts(data.products);
      })
      .catch(() => {});
  }, [setProducts]);

  const handlePurchase = async () => {
    if (!purchaseProduct) return;
    if (!user) {
      setAuthMode('login');
      setShowAuthModal(true);
      toast({ title: 'Prijava potrebna', description: 'Morate biti prijavljeni za kupovinu.' });
      setPurchaseProduct(null);
      return;
    }

    setOrderLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: purchaseProduct.id,
          customerName: customerName || user.name || undefined,
          customerEmail: customerEmail || user.email || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Greška pri kupovini');
      toast({ title: 'Kupovina uspešna!', description: data.message });
      setPurchaseProduct(null);
      setCustomerName('');
      setCustomerEmail('');
    } catch (err) {
      toast({ title: 'Greška', description: err instanceof Error ? err.message : 'Kupovina nije uspela', variant: 'destructive' });
    } finally {
      setOrderLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Prodavnica</h1>
          <p className="mt-2 text-gray-600">Izaberite planer koji vam najviše odgovara</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card
                className={`relative h-full overflow-hidden border-none shadow-md transition-shadow hover:shadow-xl ${
                  product.popular ? 'ring-2' : ''
                }`}
                style={product.popular ? { ringColor: product.color || '#10b981' } : {}}
              >
                {product.popular && (
                  <div
                    className="absolute right-0 top-0 rounded-bl-lg px-3 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: product.color || '#10b981' }}
                  >
                    <Star className="mr-1 inline h-3 w-3" /> Popularno
                  </div>
                )}
                <CardHeader className="pb-3">
                  <div
                    className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${product.color || '#6b7280'}15`, color: product.color || '#6b7280' }}
                  >
                    {iconMap[product.icon || ''] || <FileText className="h-6 w-6" />}
                  </div>
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <CardDescription className="line-clamp-2 text-xs">
                    {product.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pb-3">
                  <div className="mb-3">
                    <span className="text-3xl font-extrabold" style={{ color: product.color || '#6b7280' }}>
                      {product.price.toLocaleString('sr-RS')}
                    </span>
                    <span className="text-sm text-muted-foreground"> {product.currency}</span>
                  </div>
                  <ul className="space-y-1">
                    {product.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-1.5 text-xs text-gray-600">
                        <Check className="h-3 w-3 flex-shrink-0" style={{ color: product.color || '#6b7280' }} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full text-white"
                    style={{ backgroundColor: product.color || '#6b7280' }}
                    onClick={() => setPurchaseProduct(product)}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" /> Kupi
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        {products.length === 0 && (
          <div className="py-16 text-center text-muted-foreground">
            <Package className="mx-auto h-12 w-12 opacity-30" />
            <p className="mt-2">Proizvodi se učitavaju...</p>
          </div>
        )}
      </motion.div>

      {/* Purchase Dialog */}
      <Dialog open={!!purchaseProduct} onOpenChange={(open) => { if (!open) setPurchaseProduct(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Kupi {purchaseProduct?.name}</DialogTitle>
            <DialogDescription>
              {purchaseProduct?.price.toLocaleString('sr-RS')} {purchaseProduct?.currency}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Ime</Label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={user?.name || 'Vaše ime'}
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder={user?.email || 'email@primer.com'}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPurchaseProduct(null)}>
              Otkaži
            </Button>
            <Button
              onClick={handlePurchase}
              disabled={orderLoading}
              className="bg-gradient-to-r from-amber-500 to-emerald-500 text-white hover:from-amber-600 hover:to-emerald-600"
            >
              {orderLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Potvrdi kupovinu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─────────────────────── ADMIN PAGE ─────────────────────── */

function AdminPage() {
  const { user, adminTab, setAdminTab } = useAppStore();
  const [analytics, setAnalytics] = useState<Record<string, unknown> | null>(null);
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [adminOrders, setAdminOrders] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  // Product form
  const [showProductForm, setShowProductForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pType, setPType] = useState('daily');
  const [pPrice, setPPrice] = useState('');
  const [pFeatures, setPFeatures] = useState('');
  const [pIcon, setPIcon] = useState('sun');
  const [pColor, setPColor] = useState('#f59e0b');
  const [pPopular, setPPopular] = useState(false);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/analytics');
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch { /* ignore */ }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/products');
      if (res.ok) {
        const data = await res.json();
        setAdminProducts(data.products);
      }
    } catch { /* ignore */ }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/orders');
      if (res.ok) {
        const data = await res.json();
        setAdminOrders(data.orders);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    setLoading(true);
    Promise.all([fetchAnalytics(), fetchProducts(), fetchOrders()]).finally(() => setLoading(false));
  }, [user, fetchAnalytics, fetchProducts, fetchOrders]);

  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Card className="max-w-md text-center">
          <CardContent className="p-8">
            <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-bold">Pristup odbijen</h2>
            <p className="mt-2 text-muted-foreground">Samo administratori mogu pristupiti ovoj stranici.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSaveProduct = async () => {
    try {
      const body = {
        name: pName,
        description: pDesc,
        type: pType,
        price: pPrice,
        currency: 'RSD',
        features: pFeatures.split(',').map((f) => f.trim()).filter(Boolean),
        icon: pIcon,
        color: pColor,
        popular: pPopular,
      };

      if (editProduct) {
        const res = await fetch('/api/admin/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editProduct.id, ...body }),
        });
        if (!res.ok) throw new Error();
        toast({ title: 'Proizvod ažuriran' });
      } else {
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
        toast({ title: 'Proizvod kreiran' });
      }
      setShowProductForm(false);
      setEditProduct(null);
      fetchProducts();
    } catch {
      toast({ title: 'Greška', description: 'Čuvanje proizvoda nije uspelo', variant: 'destructive' });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast({ title: 'Proizvod obrisan' });
      fetchProducts();
    } catch {
      toast({ title: 'Greška', description: 'Brisanje nije uspelo', variant: 'destructive' });
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error();
      toast({ title: 'Status ažuriran' });
      fetchOrders();
    } catch {
      toast({ title: 'Greška', description: 'Ažuriranje statusa nije uspelo', variant: 'destructive' });
    }
  };

  const openEditProduct = (product: Product) => {
    setEditProduct(product);
    setPName(product.name);
    setPDesc(product.description);
    setPType(product.type);
    setPPrice(String(product.price));
    setPFeatures(product.features.join(', '));
    setPIcon(product.icon || 'sun');
    setPColor(product.color || '#f59e0b');
    setPPopular(product.popular);
    setShowProductForm(true);
  };

  const openNewProduct = () => {
    setEditProduct(null);
    setPName('');
    setPDesc('');
    setPType('daily');
    setPPrice('');
    setPFeatures('');
    setPIcon('sun');
    setPColor('#f59e0b');
    setPPopular(false);
    setShowProductForm(true);
  };

  const stats = analytics?.stats as { totalUsers: number; totalPlanners: number; totalOrders: number; totalRevenue: number } | undefined;
  const dailyStats = analytics?.dailyStats as Array<Record<string, unknown>> | undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">Admin Panel</h1>
          <p className="mt-2 text-gray-600">Upravljanje aplikacijom i podacima</p>
        </div>

        <Tabs value={adminTab} onValueChange={(v) => setAdminTab(v as 'dashboard' | 'products' | 'orders')}>
          <TabsList className="mb-6">
            <TabsTrigger value="dashboard"><TrendingUp className="mr-1 h-4 w-4" /> Dashboard</TabsTrigger>
            <TabsTrigger value="products"><Package className="mr-1 h-4 w-4" /> Proizvodi</TabsTrigger>
            <TabsTrigger value="orders"><ShoppingCart className="mr-1 h-4 w-4" /> Narudžbe</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            {loading ? (
              <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
              </div>
            ) : (
              <>
                <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Korisnici', value: stats?.totalUsers ?? 0, icon: <Users className="h-5 w-5" />, color: 'text-amber-500', bg: 'bg-amber-50' },
                    { label: 'Planeri', value: stats?.totalPlanners ?? 0, icon: <FileText className="h-5 w-5" />, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'Narudžbe', value: stats?.totalOrders ?? 0, icon: <ShoppingCart className="h-5 w-5" />, color: 'text-violet-500', bg: 'bg-violet-50' },
                    { label: 'Prihod', value: `${(stats?.totalRevenue ?? 0).toLocaleString('sr-RS')} RSD`, icon: <DollarSign className="h-5 w-5" />, color: 'text-rose-500', bg: 'bg-rose-50' },
                  ].map((s) => (
                    <Card key={s.label} className="border-none shadow-md">
                      <CardContent className="flex items-center gap-4 p-6">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.bg} ${s.color}`}>
                          {s.icon}
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{s.label}</p>
                          <p className="text-2xl font-bold">{s.value}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Simple Analytics Chart */}
                <Card className="border-none shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg">Dnevna statistika</CardTitle>
                    <CardDescription>Pregled aktivnosti u poslednjih 14 dana</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {dailyStats && dailyStats.length > 0 ? (
                      <div className="space-y-3">
                        {dailyStats.map((day, i) => {
                          const pv = typeof day.pageViews === 'number' ? day.pageViews : 0;
                          const maxPv = Math.max(...dailyStats.map((d) => typeof d.pageViews === 'number' ? d.pageViews : 0), 1);
                          return (
                            <div key={i} className="flex items-center gap-3">
                              <span className="w-20 text-xs text-muted-foreground">{day.date as string}</span>
                              <div className="flex-1">
                                <Progress value={(pv / maxPv) * 100} className="h-3" />
                              </div>
                              <span className="w-10 text-right text-xs font-medium">{pv}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-center text-sm text-muted-foreground py-8">Nema podataka za prikaz</p>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products">
            <div className="mb-4 flex justify-end">
              <Button onClick={openNewProduct} className="bg-gradient-to-r from-amber-500 to-emerald-500 text-white hover:from-amber-600 hover:to-emerald-600">
                <Plus className="mr-1 h-4 w-4" /> Novi proizvod
              </Button>
            </div>
            <Card className="border-none shadow-md">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Naziv</TableHead>
                      <TableHead>Tip</TableHead>
                      <TableHead>Cena</TableHead>
                      <TableHead>Popularno</TableHead>
                      <TableHead className="text-right">Akcije</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {adminProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{product.type}</Badge>
                        </TableCell>
                        <TableCell>{product.price.toLocaleString('sr-RS')} {product.currency}</TableCell>
                        <TableCell>
                          {product.popular ? <Badge className="bg-emerald-500 text-white">Da</Badge> : <Badge variant="outline">Ne</Badge>}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" onClick={() => openEditProduct(product)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteProduct(product.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {adminProducts.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          Nema proizvoda
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card className="border-none shadow-md">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Proizvod</TableHead>
                      <TableHead>Kupac</TableHead>
                      <TableHead>Iznos</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Akcije</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {adminOrders.map((order) => {
                      const product = order.product as Record<string, unknown> | undefined;
                      return (
                        <TableRow key={order.id as string}>
                          <TableCell className="font-mono text-xs">{(order.id as string).slice(0, 8)}...</TableCell>
                          <TableCell>{product?.name as string || '—'}</TableCell>
                          <TableCell>{(order.customerName as string) || (order.customerEmail as string) || '—'}</TableCell>
                          <TableCell>{(order.amount as number)?.toLocaleString('sr-RS')} {order.currency as string}</TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                order.status === 'completed' ? 'border-emerald-500 text-emerald-600' :
                                order.status === 'cancelled' ? 'border-destructive text-destructive' :
                                'border-amber-500 text-amber-600'
                              }
                            >
                              {order.status === 'completed' ? 'Završeno' : order.status === 'cancelled' ? 'Otkazano' : 'Na čekanju'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Select
                              value={order.status as string}
                              onValueChange={(val) => handleUpdateOrderStatus(order.id as string, val)}
                            >
                              <SelectTrigger className="h-8 w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Na čekanju</SelectItem>
                                <SelectItem value="completed">Završeno</SelectItem>
                                <SelectItem value="cancelled">Otkazano</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {adminOrders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          Nema narudžbi
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Product Form Dialog */}
      <Dialog open={showProductForm} onOpenChange={setShowProductForm}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editProduct ? 'Uredi proizvod' : 'Novi proizvod'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Naziv</Label>
                <Input value={pName} onChange={(e) => setPName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Tip</Label>
                <Select value={pType} onValueChange={setPType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Dnevni</SelectItem>
                    <SelectItem value="weekly">Nedeljni</SelectItem>
                    <SelectItem value="monthly">Mesečni</SelectItem>
                    <SelectItem value="bundle">Bundle</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Opis</Label>
              <Textarea value={pDesc} onChange={(e) => setPDesc(e.target.value)} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cena (RSD)</Label>
                <Input type="number" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Ikona</Label>
                <Select value={pIcon} onValueChange={setPIcon}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sun">Sun</SelectItem>
                    <SelectItem value="calendar">Calendar</SelectItem>
                    <SelectItem value="calendar-days">Calendar Days</SelectItem>
                    <SelectItem value="package">Package</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Boja</Label>
                <Input value={pColor} onChange={(e) => setPColor(e.target.value)} />
              </div>
              <div className="flex items-end gap-2 pb-1">
                <Switch checked={pPopular} onCheckedChange={setPPopular} />
                <Label>Popularno</Label>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Karakteristike (odvojene zarezom)</Label>
              <Input value={pFeatures} onChange={(e) => setPFeatures(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProductForm(false)}>Otkaži</Button>
            <Button onClick={handleSaveProduct} className="bg-gradient-to-r from-amber-500 to-emerald-500 text-white hover:from-amber-600 hover:to-emerald-600">
              Sačuvaj
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─────────────────────── MAIN PAGE ─────────────────────── */

export default function Home() {
  const { currentPage, setUser } = useAppStore();

  // Check auth on mount
  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {});

    // Seed initial data
    fetch('/api/seed', { method: 'POST' }).catch(() => {});
  }, [setUser]);

  // Track page views
  useEffect(() => {
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType: 'page_view', page: currentPage }),
    }).catch(() => {});
  }, [currentPage]);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'creator':
        return <CreatorPage />;
      case 'shop':
        return <ShopPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      <AuthModal />
    </div>
  );
}
