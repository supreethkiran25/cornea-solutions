import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { Button, Card, Input } from '../components/ui';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError(
        'Cloud authentication is not connected yet. Cornea OS is currently running in single-user Local Mode. Configure Supabase Auth to enable employee sign-in.'
      );
      return;
    }
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <Card className="w-full max-w-sm p-6">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/cornea-logo.png"
            alt="Cornea Solutions"
            className="mb-3 h-14 w-auto object-contain"
          />
          <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            Cornea Solutions
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Authorized staff sign in · No public registration
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Local Mode:</strong> Employee login activates once Supabase Auth is configured. No passwords are stored on this device.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Username or Email"
            required
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. ravichandra"
          />
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-[31px] text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </div>
          )}

          <Button type="submit" className="mt-1 w-full">
            <Lock className="h-4 w-4" /> Sign In
          </Button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800">
          Need access or a password reset? Contact Mr. Ravichandra (Store Owner).
          <div className="mt-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1 font-medium text-optical-500 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Local Workspace
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
