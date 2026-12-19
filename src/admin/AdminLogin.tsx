import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../components/BrandLogo';

interface AdminLoginProps {
  onSuccess: (token: string) => void;
  onBackToStore: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onSuccess,
  onBackToStore,
}) => {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { needsSetup?: boolean }) => {
        if (!active) return;
        setNeedsSetup(Boolean(data.needsSetup));
        setLoadingStatus(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (needsSetup) {
      if (password.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('As senhas digitadas não coincidem.');
        return;
      }
    } else if (!password) {
      setError('Digite a senha de acesso.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error || 'Não foi possível entrar.');
        setSubmitting(false);
        return;
      }
      onSuccess(data.token);
    } catch {
      setError('Erro de conexão com o servidor.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto my-auto">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-[#141715] mb-6 min-h-[36px] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para a loja
        </button>

        <div className="bg-white rounded-xl border border-neutral-200 shadow-[0_14px_40px_rgba(10,20,14,0.06)] overflow-hidden">
          {/* Top Emerald Header Strip */}
          <div className="bg-[#0E4D28] px-6 py-6 text-white flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0">
              <BrandMark className="w-6 h-6" inverted />
            </div>
            <div>
              <h1 className="font-['Plus_Jakarta_Sans'] font-bold text-lg tracking-tight">
                Mateus Imports · Admin
              </h1>
              <p className="text-xs text-white/75 mt-0.5">
                Painel de gestão de lucro, pedidos e catálogo
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-7">
            {loadingStatus ? (
              <div className="py-8 text-center text-sm text-neutral-500">
                Verificando acesso administrativo...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#141715]">
                    {needsSetup ? (
                      <>
                        <ShieldCheck className="w-4 h-4 text-[#0E4D28]" />
                        <span>Primeiro acesso — definir senha</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-[#0E4D28]" />
                        <span>Entrar no painel</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    {needsSetup
                      ? 'Crie a senha de administrador para proteger o painel da loja.'
                      : 'Informe sua senha para acessar o dashboard financeiro e o estoque.'}
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-pass"
                    className="block text-xs font-semibold text-neutral-700"
                  >
                    {needsSetup ? 'Nova senha (mín. 6 caracteres)' : 'Senha'}
                  </label>
                  <div className="relative">
                    <input
                      id="admin-pass"
                      type={showPassword ? 'text' : 'password'}
                      autoFocus
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Digite sua senha"
                      className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-neutral-500 hover:text-neutral-800"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {needsSetup && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-pass-confirm"
                      className="block text-xs font-semibold text-neutral-700"
                    >
                      Confirmar senha
                    </label>
                    <input
                      id="admin-pass-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita a senha"
                      className="w-full h-11 px-3.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] rounded-lg bg-[#0E4D28] hover:bg-[#0A3A1E] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {submitting
                    ? 'Entrando...'
                    : needsSetup
                    ? 'Salvar senha e entrar'
                    : 'Entrar no painel'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-neutral-400 pt-6">
        &copy; 2026 Mateus Imports · Acesso restrito
      </p>
    </div>
  );
};
