import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import type { ArtworkType, CategoryInfo, Product } from '../types';

interface AdminCategoriesProps {
  token: string;
  categories: CategoryInfo[];
  products: Product[];
  onRefresh: () => Promise<void>;
}

const ARTWORK_OPTIONS: { value: ArtworkType; label: string }[] = [
  { value: 'tshirt', label: 'Camiseta' },
  { value: 'polo', label: 'Gola Polo' },
  { value: 'oversized', label: 'Oversized' },
  { value: 'hoodie', label: 'Suéter / Moletom' },
  { value: 'short-linho', label: 'Short Linho' },
  { value: 'short-tactel', label: 'Short Tactel' },
  { value: 'pants-tailored', label: 'Calça Alfaiataria' },
  { value: 'pants-jeans', label: 'Calça Jeans' },
  { value: 'watch-hublot', label: 'Relógio' },
  { value: 'belt', label: 'Cinto / Acessório' },
];

export const AdminCategories: React.FC<AdminCategoriesProps> = ({
  token,
  categories,
  products,
  onRefresh,
}) => {
  const [name, setName] = useState('');
  const [previewArtwork, setPreviewArtwork] = useState<ArtworkType>('tshirt');
  const [showInTopNav, setShowInTopNav] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Edit modal state
  const [editingCat, setEditingCat] = useState<CategoryInfo | null>(null);
  const [editName, setEditName] = useState('');
  const [editArtwork, setEditArtwork] = useState<ArtworkType>('tshirt');
  const [editShowInTopNav, setEditShowInTopNav] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation modal state
  const [deletingCat, setDeletingCat] = useState<{
    category: CategoryInfo;
    productCount: number;
  } | null>(null);
  const [moveTargetId, setMoveTargetId] = useState('');
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [modalError, setModalError] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (name.trim().length < 2) {
      setError('Informe o nome da categoria.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          previewArtwork,
          showInTopNav,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Erro ao cadastrar categoria.');
        setSaving(false);
        return;
      }
      setName('');
      setSuccess('Categoria cadastrada e já visível no site.');
      await onRefresh();
    } catch {
      setError('Erro de conexão ao salvar categoria.');
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (cat: CategoryInfo) => {
    setError('');
    setSuccess('');
    setModalError('');
    setEditingCat(cat);
    setEditName(cat.name);
    setEditArtwork(cat.previewArtwork || 'tshirt');
    setEditShowInTopNav(cat.showInTopNav);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    if (editName.trim().length < 2) {
      setModalError('O nome da categoria deve ter pelo menos 2 letras.');
      return;
    }

    setSavingEdit(true);
    setModalError('');
    try {
      const res = await fetch(
        `/api/admin/categories/${encodeURIComponent(editingCat.id)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editName.trim(),
            previewArtwork: editArtwork,
            showInTopNav: editShowInTopNav,
          }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setModalError(data.error || 'Erro ao editar categoria.');
        setSavingEdit(false);
        return;
      }

      setEditingCat(null);
      setSuccess('Categoria atualizada na loja e nos produtos.');
      await onRefresh();
    } catch {
      setModalError('Erro de conexão ao atualizar categoria.');
    } finally {
      setSavingEdit(false);
    }
  };

  const openDeleteDialog = (cat: CategoryInfo, count: number) => {
    setError('');
    setSuccess('');
    setModalError('');
    const firstOther = categories.find((c) => c.id !== cat.id);
    setMoveTargetId(firstOther?.id || '');
    setDeletingCat({ category: cat, productCount: count });
  };

  const handleConfirmDelete = async (mode: 'empty' | 'move' | 'cascade') => {
    if (!deletingCat) return;
    setDeletingBusy(true);
    setModalError('');

    try {
      let query = '';
      if (mode === 'move' && moveTargetId) {
        query = `?moveTo=${encodeURIComponent(moveTargetId)}`;
      } else if (mode === 'cascade') {
        query = '?cascade=true';
      }

      const res = await fetch(
        `/api/admin/categories/${encodeURIComponent(deletingCat.category.id)}${query}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setModalError(data.error || 'Não foi possível excluir a categoria.');
        setDeletingBusy(false);
        return;
      }

      setDeletingCat(null);
      setSuccess(
        mode === 'move'
          ? 'Produtos movidos e categoria excluída.'
          : 'Categoria excluída com sucesso.'
      );
      await onRefresh();
    } catch {
      setModalError('Erro de conexão ao excluir categoria.');
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Category Form */}
      <div className="p-5 sm:p-6 rounded-lg border border-neutral-200 bg-white space-y-4">
        <div>
          <h2 className="font-['Plus_Jakarta_Sans'] text-base sm:text-lg font-bold text-[#141715]">
            Cadastrar nova categoria
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Novas categorias ficam disponíveis imediatamente na loja e no cadastro
            de itens.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#0E4D28]">
            {success}
          </div>
        )}

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
        >
          <div className="sm:col-span-5 space-y-1.5">
            <label
              htmlFor="cat-name"
              className="block text-xs font-semibold text-neutral-700"
            >
              Nome da categoria *
            </label>
            <input
              id="cat-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Bonés Importados"
              className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
            />
          </div>

          <div className="sm:col-span-4 space-y-1.5">
            <label
              htmlFor="cat-art"
              className="block text-xs font-semibold text-neutral-700"
            >
              Capa de estúdio padrão
            </label>
            <select
              id="cat-art"
              value={previewArtwork}
              onChange={(e) => setPreviewArtwork(e.target.value as ArtworkType)}
              className="w-full h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#0E4D28]"
            >
              {ARTWORK_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3 flex items-center justify-between sm:justify-end gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showInTopNav}
                onChange={(e) => setShowInTopNav(e.target.checked)}
                className="accent-[#0E4D28] w-4 h-4"
              />
              <span>Exibir no topo</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] disabled:opacity-60 text-white text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4" />
              {saving ? 'Salvando...' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>

      {/* Category Table */}
      <div className="rounded-lg border border-neutral-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h3 className="font-['Plus_Jakarta_Sans'] text-sm sm:text-base font-bold text-[#141715]">
            Categorias cadastradas ({categories.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/70 text-xs font-semibold text-neutral-500">
                <th className="py-3 px-4">Categoria</th>
                <th className="py-3 px-4">Identificador</th>
                <th className="py-3 px-4 text-right">Produtos</th>
                <th className="py-3 px-4">Menu superior</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {categories.map((cat) => {
                const count = products.filter(
                  (p) => p.categoryId === cat.id
                ).length;
                return (
                  <tr key={cat.id} className="hover:bg-neutral-50/70">
                    <td className="py-3 px-4 font-medium text-[#141715]">
                      {cat.name}
                    </td>
                    <td className="py-3 px-4 text-xs text-neutral-500 font-mono">
                      {cat.id}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">
                      {count}
                    </td>
                    <td className="py-3 px-4 text-xs text-neutral-600">
                      {cat.showInTopNav ? 'Visível' : 'Somente vitrine'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => openEditModal(cat)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E4D28] hover:underline"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => openDeleteDialog(cat, count)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Category Modal */}
      {editingCat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editar categoria"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-neutral-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#141715]">
                Editar categoria
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                aria-label="Fechar"
                className="p-1 text-neutral-500 hover:text-[#141715]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
              {modalError && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
                  {modalError}
                </div>
              )}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-neutral-700">
                  Nome da categoria *
                </label>
                <input
                  type="text"
                  autoFocus
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-neutral-700">
                  Capa de estúdio padrão
                </label>
                <select
                  value={editArtwork}
                  onChange={(e) => setEditArtwork(e.target.value as ArtworkType)}
                  className="w-full h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#0E4D28]"
                >
                  {ARTWORK_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editShowInTopNav}
                  onChange={(e) => setEditShowInTopNav(e.target.checked)}
                  className="accent-[#0E4D28] w-4 h-4"
                />
                <span>Exibir na barra superior da loja</span>
              </label>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="h-10 px-4 rounded-md border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="h-10 px-5 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {savingEdit ? 'Salvando...' : 'Salvar alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Category Confirmation Modal */}
      {deletingCat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Excluir categoria"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-neutral-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#141715]">
                Excluir categoria
              </h3>
              <button
                type="button"
                onClick={() => setDeletingCat(null)}
                aria-label="Fechar"
                className="p-1 text-neutral-500 hover:text-[#141715]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm">
              {modalError && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
                  {modalError}
                </div>
              )}
              {deletingCat.productCount === 0 ? (
                <>
                  <p className="text-neutral-700">
                    Deseja excluir a categoria{' '}
                    <strong>{deletingCat.category.name}</strong>?
                  </p>
                  <div className="flex justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setDeletingCat(null)}
                      className="h-10 px-4 rounded-md border border-neutral-300 text-sm font-medium"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={deletingBusy}
                      onClick={() => void handleConfirmDelete('empty')}
                      className="h-10 px-4 rounded-md bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold"
                    >
                      {deletingBusy ? 'Excluindo...' : 'Confirmar exclusão'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-neutral-700 leading-relaxed">
                    A categoria <strong>{deletingCat.category.name}</strong>{' '}
                    possui <strong>{deletingCat.productCount}</strong>{' '}
                    {deletingCat.productCount === 1
                      ? 'produto cadastrado'
                      : 'produtos cadastrados'}
                    . Escolha o que fazer:
                  </p>

                  {categories.length > 1 && (
                    <div className="p-3.5 rounded-lg border border-neutral-200 bg-neutral-50 space-y-2.5">
                      <label className="block text-xs font-semibold text-neutral-700">
                        Mover produtos para outra categoria antes de excluir:
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={moveTargetId}
                          onChange={(e) => setMoveTargetId(e.target.value)}
                          className="flex-1 h-9 px-2.5 rounded-md border border-neutral-300 bg-white text-xs sm:text-sm"
                        >
                          {categories
                            .filter((c) => c.id !== deletingCat.category.id)
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          disabled={deletingBusy || !moveTargetId}
                          onClick={() => void handleConfirmDelete('move')}
                          className="h-9 px-3 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          Mover e excluir
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() => setDeletingCat(null)}
                      className="h-10 px-4 rounded-md border border-neutral-300 text-sm font-medium"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={deletingBusy}
                      onClick={() => void handleConfirmDelete('cascade')}
                      className="h-10 px-4 rounded-md bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold"
                    >
                      {deletingBusy
                        ? 'Excluindo...'
                        : 'Excluir categoria e produtos'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
