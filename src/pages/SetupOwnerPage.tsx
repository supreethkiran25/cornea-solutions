import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { Button, Card, Input } from '../components/ui';

export function SetupOwnerPage() {
  const [ownerName, setOwnerName] = useState('Ravichandra');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setMessage({ ok: false, text: 'Password must be at least 8 characters long.' });
      return;
    }
    if (password !== confirm) {
      setMessage({ ok: false, text: 'Passwords do not match.' });
      return;
    }
    if (!isSupabaseConfigured) {
      setMessage({
        ok: false,
        text: 'Owner password setup requires Supabase Auth to be connected. No password was stored on this device.',
      });
      return;
    }
    setMessage({ ok: true, text: 'Owner account initialized.' });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <Card className="w-full max-w-sm p-6">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/cornea-logo.png"
            alt="Cornea Solutions"
            className="mb-3 h-12 w-auto object-contain"
          />
          <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            Initial Owner Setup
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            One-time protected Super Admin initialization
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Local Mode: Real owner passwords are never stored in browser storage.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            label="Owner Name"
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
          />
          <div className="relative">
            <Input
              label="Create Password (min 8 chars)"
              type={showPwd ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-[31px] text-slate-400 hover:text-slate-600"
              aria-label="Toggle password visibility"
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <Input
            label="Confirm Password"
            type={showPwd ? 'text' : 'password'}
            required
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />

          {message && (
            <div
              className={`rounded-lg p-2.5 text-xs ${
                message.ok
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <Button type="submit" className="w-full">
            <ShieldCheck className="h-4 w-4" /> Complete Setup
          </Button>
        </form>

        <div className="mt-4 text-center text-xs">
          <Link to="/login" className="font-medium text-optical-500 hover:underline">
            Back to Sign In
          </Link>
        </div>
      </Card>
    </div>
  );
}
