import React, { useMemo, useState } from 'react';
import {
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ProductArtwork } from '../components/ProductArtwork';
import { formatBRLFull } from '../data/catalog';
import type { ArtworkType, CategoryInfo, Product } from '../types';

interface AdminProductsProps {
  token: string;
  categories: CategoryInfo[];
  products: Product[];
  onRefresh: () => Promise<void>;
}

const MAX_DIMENSION = 1200;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Falha ao ler o arquivo.'));
      }
    };
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsDataURL(file);
  });
}

async function prepareImageDataUrl(file: File): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/gif') {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      const needsResize =
        w > MAX_DIMENSION || h > MAX_DIMENSION || file.size > 900 * 1024;
      if (!needsResize || !w || !h) {
        resolve(rawDataUrl);
        return;
      }

      const scale = Math.min(1, MAX_DIMENSION / Math.max(w, h));
      const targetW = Math.max(1, Math.round(w * scale));
      const targetH = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const outMime =
        file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const compressed = canvas.toDataURL(outMime, 0.88);
      resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

async function uploadProductImage(file: File, token: string): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione um arquivo de imagem (JPG, PNG, WebP ou GIF).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('A foto selecionada é muito grande (máximo 15 MB).');
  }

  const dataUrl = await prepareImageDataUrl(file);
  const res = await fetch('/api/admin/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dataUrl }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Não foi possível enviar a foto.');
  }
  return data.url;
}

const ARTWORK_OPTIONS: { value: ArtworkType; label: string }[] = [
  { value: 'tshirt', label: 'Camiseta (Estúdio)' },
  { value: 'polo', label: 'Gola Polo (Estúdio)' },
  { value: 'oversized', label: 'Oversized (Estúdio)' },
  { value: 'hoodie', label: 'Suéter / Moletom (Estúdio)' },
  { value: 'short-linho', label: 'Short Linho (Estúdio)' },
  { value: 'short-tactel', label: 'Short Tactel (Estúdio)' },
  { value: 'short-sarja', label: 'Short Sarja (Estúdio)' },
  { value: 'pants-tailored', label: 'Calça Alfaiataria (Estúdio)' },
  { value: 'pants-jeans', label: 'Calça Jeans (Estúdio)' },
  { value: 'watch-hublot', label: 'Relógio Luxo (Estúdio)' },
  { value: 'belt', label: 'Cinto Couro (Estúdio)' },
  { value: 'bracelet-beads', label: 'Pulseira Ônix (Estúdio)' },
];

export const AdminProducts: React.FC<AdminProductsProps> = ({
  token,
  categories,
  products,
  onRefresh,
}) => {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [size, setSize] = useState('');
  const [artwork, setArtwork] = useState<ArtworkType>('tshirt');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [material, setMaterial] = useState('');
  const [description, setDescription] = useState('');
  const [isNewArrival, setIsNewArrival] = useState(true);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [saving, setSaving] = useState(false);
  const [uploadingCreate, setUploadingCreate] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Edit product modal state
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCostPrice, setEditCostPrice] = useState('');
  const [editOriginalPrice, setEditOriginalPrice] = useState('');
  const [editSize, setEditSize] = useState('');
  const [editArtwork, setEditArtwork] = useState<ArtworkType>('tshirt');
  const [editCustomImageUrl, setEditCustomImageUrl] = useState('');
  const [editMaterial, setEditMaterial] = useState('');
  const [editFit, setEditFit] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editIsNewArrival, setEditIsNewArrival] = useState(false);
  const [editInStock, setEditInStock] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);
  const [uploadingEdit, setUploadingEdit] = useState(false);
  const [modalError, setModalError] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCat !== 'all' && p.categoryId !== filterCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [products, search, filterCat]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const numericPrice = Number(price.replace(',', '.'));
    if (
      !name.trim() ||
      !categoryId ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0
    ) {
      setError('Informe nome, categoria e preço válido.');
      return;
    }

    const numericCost = costPrice
      ? Number(costPrice.replace(',', '.'))
      : undefined;
    const numericOriginal = originalPrice
      ? Number(originalPrice.replace(',', '.'))
      : undefined;

    setSaving(true);
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          categoryId,
          price: numericPrice,
          costPrice: numericCost,
          originalPrice: numericOriginal,
          size: size.trim() || undefined,
          artwork,
          customImageUrl: customImageUrl.trim() || undefined,
          material: material.trim() || undefined,
          description: description.trim() || undefined,
          isNewArrival,
          inStock: true,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Erro ao cadastrar item.');
        setSaving(false);
        return;
      }

      setName('');
      setPrice('');
      setCostPrice('');
      setOriginalPrice('');
      setSize('');
      setCustomImageUrl('');
      setMaterial('');
      setDescription('');
      setSuccess('Novo item cadastrado e publicado na loja.');
      await onRefresh();
    } catch {
      setError('Erro de conexão ao salvar produto.');
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (p: Product) => {
    setError('');
    setSuccess('');
    setModalError('');
    setEditingProd(p);
    setEditName(p.name);
    setEditCategoryId(p.categoryId);
    setEditPrice(String(p.price));
    setEditCostPrice(
      String(p.costPrice ?? Math.round(p.price * 0.55))
    );
    setEditOriginalPrice(p.originalPrice ? String(p.originalPrice) : '');
    setEditSize(p.size || '');
    setEditArtwork(p.artwork);
    setEditCustomImageUrl(p.customImageUrl || '');
    setEditMaterial(p.material);
    setEditFit(p.fit);
    setEditDescription(p.description);
    setEditIsNewArrival(Boolean(p.isNewArrival));
    setEditInStock(p.inStock);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd) return;

    const numericPrice = Number(editPrice.replace(',', '.'));
    if (!editName.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setModalError('Informe nome válido e preço maior que zero.');
      return;
    }

    const numericCost = editCostPrice
      ? Number(editCostPrice.replace(',', '.'))
      : 0;
    const numericOriginal = editOriginalPrice.trim()
      ? Number(editOriginalPrice.replace(',', '.'))
      : null;

    setSavingEdit(true);
    setModalError('');
    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(editingProd.id)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editName.trim(),
            categoryId: editCategoryId,
            size: editSize.trim(),
            price: numericPrice,
            costPrice: Number.isFinite(numericCost) ? numericCost : 0,
            originalPrice: numericOriginal,
            artwork: editArtwork,
            customImageUrl: editCustomImageUrl.trim(),
            material: editMaterial.trim(),
            fit: editFit.trim(),
            description: editDescription.trim(),
            isNewArrival: editIsNewArrival,
            inStock: editInStock,
          }),
        }
      );

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setModalError(data.error || 'Erro ao salvar alterações do produto.');
        setSavingEdit(false);
        return;
      }

      setEditingProd(null);
      setSuccess('Produto atualizado na loja.');
      await onRefresh();
    } catch {
      setModalError('Erro de conexão ao atualizar produto.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStock = async (product: Product) => {
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ inStock: !product.inStock }),
      });
      if (!res.ok) {
        setError('Erro ao atualizar disponibilidade.');
        return;
      }
      await onRefresh();
    } catch {
      setError('Erro ao atualizar disponibilidade.');
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || 'Erro ao remover produto.');
        return;
      }
      setSuccess('Produto removido da loja.');
      await onRefresh();
    } catch {
      setError('Erro ao remover produto.');
    }
  };

  const handleSelectCreateFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploadingCreate(true);
    try {
      const uploadedUrl = await uploadProductImage(file, token);
      setCustomImageUrl(uploadedUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao enviar foto.'
      );
    } finally {
      setUploadingCreate(false);
    }
  };

  const handleSelectEditFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setModalError('');
    setUploadingEdit(true);
    try {
      const uploadedUrl = await uploadProductImage(file, token);
      setEditCustomImageUrl(uploadedUrl);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Erro ao enviar foto.'
      );
    } finally {
      setUploadingEdit(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Product Form */}
      <div className="p-5 sm:p-6 rounded-lg border border-neutral-200 bg-white space-y-4">
        <div>
          <h2 className="font-['Plus_Jakarta_Sans'] text-base sm:text-lg font-bold text-[#141715]">
            Cadastrar novo item para o site
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Informe o custo unitário para calcular automaticamente o lucro
            líquido nos relatórios.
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

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="prod-name"
                className="block text-xs font-semibold text-neutral-700"
              >
                Nome do produto *
              </label>
              <input
                id="prod-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Camisa Polo Hugo Preta"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-cat"
                className="block text-xs font-semibold text-neutral-700"
              >
                Categoria *
              </label>
              <select
                id="prod-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#0E4D28]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-size"
                className="block text-xs font-semibold text-neutral-700"
              >
                Tamanho
              </label>
              <input
                id="prod-size"
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="Ex: M, G, 42 ou Único"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-price"
                className="block text-xs font-semibold text-neutral-700"
              >
                Preço de venda (R$) *
              </label>
              <input
                id="prod-price"
                type="number"
                step="0.01"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="127.00"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm tabular-nums focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-cost"
                className="block text-xs font-semibold text-neutral-700"
              >
                Custo unitário (R$)
              </label>
              <input
                id="prod-cost"
                type="number"
                step="0.01"
                min="0"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="65.00"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm tabular-nums focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-orig"
                className="block text-xs font-semibold text-neutral-700"
              >
                Preço anterior (se oferta)
              </label>
              <input
                id="prod-orig"
                type="number"
                step="0.01"
                min="0"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="Opcional"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm tabular-nums focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="prod-art"
                className="block text-xs font-semibold text-neutral-700"
              >
                Foto de estúdio
              </label>
              <select
                id="prod-art"
                value={artwork}
                onChange={(e) => setArtwork(e.target.value as ArtworkType)}
                className="w-full h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#0E4D28]"
              >
                {ARTWORK_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <span className="block text-xs font-semibold text-neutral-700">
                Foto do produto (galeria ou computador)
              </span>
              <div className="flex items-center gap-3 p-2.5 rounded-md border border-neutral-300 bg-neutral-50/70">
                <div className="w-12 h-12 rounded-md overflow-hidden shrink-0 border border-neutral-200 bg-white">
                  <ProductArtwork
                    compact
                    product={{
                      id: 'preview-create',
                      name: name || 'Prévia',
                      categoryId,
                      categoryLabel: '',
                      price: 0,
                      artwork,
                      customImageUrl: customImageUrl || undefined,
                      primaryColor: '#18181B',
                      secondaryColor: '#C8A23C',
                      description: '',
                      material: '',
                      fit: '',
                      inStock: true,
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-white border border-neutral-300 hover:border-[#0E4D28] text-xs font-semibold text-[#141715] cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-[#0E4D28]" />
                    <span>
                      {uploadingCreate
                        ? 'Enviando foto...'
                        : customImageUrl
                        ? 'Trocar foto'
                        : 'Escolher foto'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      disabled={uploadingCreate}
                      onChange={handleSelectCreateFile}
                      className="sr-only"
                    />
                  </label>
                  {customImageUrl ? (
                    <button
                      type="button"
                      onClick={() => setCustomImageUrl('')}
                      className="text-xs font-medium text-neutral-500 hover:text-red-600"
                    >
                      Usar foto de estúdio
                    </button>
                  ) : (
                    <span className="text-[11px] text-neutral-500">
                      Opcional · JPG, PNG ou WebP
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="prod-material"
                className="block text-xs font-semibold text-neutral-700"
              >
                Material / Detalhes técnicos
              </label>
              <input
                id="prod-material"
                type="text"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Ex: Algodão peruano fio 30.1"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-4">
              <label
                htmlFor="prod-desc"
                className="block text-xs font-semibold text-neutral-700"
              >
                Descrição do produto
              </label>
              <input
                id="prod-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição exibida na página do item"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
                className="accent-[#0E4D28] w-4 h-4"
              />
              <span>Destacar em &ldquo;Novidades&rdquo; na página inicial</span>
            </label>

            <button
              type="submit"
              disabled={saving || uploadingCreate}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              {saving ? 'Cadastrando...' : 'Cadastrar produto'}
            </button>
          </div>
        </form>
      </div>

      {/* Products List */}
      <div className="rounded-lg border border-neutral-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-['Plus_Jakarta_Sans'] text-sm sm:text-base font-bold text-[#141715]">
            Catálogo da loja ({filteredProducts.length} de {products.length})
          </h3>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar produto..."
                className="h-9 pl-8 pr-3 rounded-md border border-neutral-300 text-xs sm:text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="h-9 px-3 rounded-md border border-neutral-300 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#0E4D28]"
            >
              <option value="all">Todas categorias</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/70 text-xs font-semibold text-neutral-500">
                <th className="py-3 px-4">Produto</th>
                <th className="py-3 px-4">Categoria</th>
                <th className="py-3 px-4 text-right">Venda</th>
                <th className="py-3 px-4 text-right">Custo</th>
                <th className="py-3 px-4 text-right">Lucro un.</th>
                <th className="py-3 px-4">Estoque</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredProducts.map((p) => {
                const cost = p.costPrice ?? Math.round(p.price * 0.55);
                const unitProfit = p.price - cost;
                return (
                  <tr key={p.id} className="hover:bg-neutral-50/70">
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="w-10 h-10 rounded overflow-hidden shrink-0 border border-neutral-200">
                          <ProductArtwork product={p} compact />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#141715] truncate">
                            {p.name}
                          </p>
                          {p.size && (
                            <p className="text-[11px] text-neutral-500">
                              Tam. {p.size}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-xs text-neutral-600 whitespace-nowrap">
                      {p.categoryLabel}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatBRLFull(p.price)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-neutral-500 tabular-nums whitespace-nowrap">
                      {formatBRLFull(cost)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#0E4D28] tabular-nums whitespace-nowrap">
                      +{formatBRLFull(unitProfit)}
                    </td>
                    <td className="py-2.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStock(p)}
                        className={`text-xs font-semibold px-2 py-1 rounded transition-colors whitespace-nowrap ${
                          p.inStock
                            ? 'text-[#0E4D28] bg-emerald-50 hover:bg-emerald-100'
                            : 'text-red-700 bg-red-50 hover:bg-red-100'
                        }`}
                      >
                        {p.inStock ? 'Disponível' : 'Esgotado'}
                      </button>
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E4D28] hover:underline"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remover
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

      {/* Edit Product Modal */}
      {editingProd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editar produto"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-xl bg-white border border-neutral-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between shrink-0">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#141715]">
                Editar produto — {editingProd.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                aria-label="Fechar"
                className="p-1 text-neutral-500 hover:text-[#141715]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEdit}
              className="p-5 space-y-4 overflow-y-auto"
            >
              {modalError && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">
                  {modalError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Nome do produto *
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Categoria *
                  </label>
                  <select
                    value={editCategoryId}
                    onChange={(e) => setEditCategoryId(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#0E4D28]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Tamanho
                  </label>
                  <input
                    type="text"
                    value={editSize}
                    onChange={(e) => setEditSize(e.target.value)}
                    placeholder="Ex: M, G, Único"
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Preço de venda (R$) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm tabular-nums focus:outline-none focus:border-[#0E4D28]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Custo unitário (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editCostPrice}
                    onChange={(e) => setEditCostPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm tabular-nums focus:outline-none focus:border-[#0E4D28]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Preço anterior (deixe vazio p/ sem oferta)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editOriginalPrice}
                    onChange={(e) => setEditOriginalPrice(e.target.value)}
                    placeholder="Ex: 137.00"
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm tabular-nums focus:outline-none focus:border-[#0E4D28]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Foto de estúdio
                  </label>
                  <select
                    value={editArtwork}
                    onChange={(e) =>
                      setEditArtwork(e.target.value as ArtworkType)
                    }
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#0E4D28]"
                  >
                    {ARTWORK_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <span className="block text-xs font-semibold text-neutral-700">
                    Foto do produto (galeria ou computador)
                  </span>
                  <div className="flex items-center gap-3.5 p-3 rounded-lg border border-neutral-300 bg-neutral-50/70">
                    <div className="w-16 h-16 rounded-md overflow-hidden shrink-0 border border-neutral-200 bg-white">
                      <ProductArtwork
                        compact
                        product={{
                          ...editingProd,
                          artwork: editArtwork,
                          customImageUrl: editCustomImageUrl || undefined,
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-white border border-neutral-300 hover:border-[#0E4D28] text-xs font-semibold text-[#141715] cursor-pointer transition-colors">
                          <ImagePlus className="w-4 h-4 text-[#0E4D28]" />
                          <span>
                            {uploadingEdit
                              ? 'Enviando foto...'
                              : editCustomImageUrl
                              ? 'Trocar arquivo de foto'
                              : 'Selecionar foto do aparelho'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            disabled={uploadingEdit}
                            onChange={handleSelectEditFile}
                            className="sr-only"
                          />
                        </label>
                        {editCustomImageUrl && (
                          <button
                            type="button"
                            onClick={() => setEditCustomImageUrl('')}
                            className="h-9 px-2.5 rounded-md text-xs font-medium text-neutral-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            Remover foto
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-500">
                        {editCustomImageUrl
                          ? 'Foto personalizada carregada — ela já aparece na prévia ao lado.'
                          : 'Nenhuma foto enviada — usando a foto padrão de estúdio acima.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Material
                  </label>
                  <input
                    type="text"
                    value={editMaterial}
                    onChange={(e) => setEditMaterial(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Modelagem / Medida
                  </label>
                  <input
                    type="text"
                    value={editFit}
                    onChange={(e) => setEditFit(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-700">
                    Descrição
                  </label>
                  <textarea
                    rows={2}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full p-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editInStock}
                    onChange={(e) => setEditInStock(e.target.checked)}
                    className="accent-[#0E4D28] w-4 h-4"
                  />
                  <span>Disponível em estoque</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editIsNewArrival}
                    onChange={(e) => setEditIsNewArrival(e.target.checked)}
                    className="accent-[#0E4D28] w-4 h-4"
                  />
                  <span>Destacar em &ldquo;Novidades&rdquo;</span>
                </label>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingProd(null)}
                  className="h-10 px-4 rounded-md border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || uploadingEdit}
                  className="h-10 px-5 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {savingEdit ? 'Salvando...' : 'Salvar alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
