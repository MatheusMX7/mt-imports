import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  createInitialOrders,
} from './src/data/seed.ts';
import type {
  ArtworkType,
  CategoryInfo,
  DeliveryMethod,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
} from './src/types.ts';

interface StoreData {
  adminPasswordHash: string | null;
  categories: CategoryInfo[];
  products: Product[];
  orders: Order[];
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_FILE = path.resolve(DATA_DIR, 'store.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const SAFE_UPLOAD_PATH_RE = /^\/uploads\/[a-z0-9_-]+\.(jpg|png|webp|gif)$/;
const SAFE_UPLOAD_FILE_RE = /^[a-z0-9_-]+\.(jpg|png|webp|gif)$/;
const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

function detectImageType(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (
    buf.length >= 6 &&
    (buf.subarray(0, 6).toString('ascii') === 'GIF87a' ||
      buf.subarray(0, 6).toString('ascii') === 'GIF89a')
  ) {
    return { ext: 'gif', mime: 'image/gif' };
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

const VALID_ARTWORKS: ArtworkType[] = [
  'hoodie',
  'tshirt',
  'oversized',
  'polo',
  'short-tactel',
  'short-sarja',
  'short-linho',
  'short-beach',
  'pants-tailored',
  'pants-jeans',
  'pants-jogger',
  'watch-hublot',
  'watch-invicta',
  'watch-diesel',
  'bracelet-leather',
  'bracelet-beads',
  'belt',
];

function ensureStore(): StoreData {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_FILE)) {
    const initial: StoreData = {
      adminPasswordHash: null,
      categories: INITIAL_CATEGORIES,
      products: INITIAL_PRODUCTS,
      orders: createInitialOrders(),
    };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      adminPasswordHash: parsed.adminPasswordHash ?? null,
      categories: Array.isArray(parsed.categories)
        ? parsed.categories
        : INITIAL_CATEGORIES,
      products: Array.isArray(parsed.products)
        ? parsed.products
        : INITIAL_PRODUCTS,
      orders: Array.isArray(parsed.orders)
        ? parsed.orders
        : createInitialOrders(),
    };
  } catch {
    const fallback: StoreData = {
      adminPasswordHash: null,
      categories: INITIAL_CATEGORIES,
      products: INITIAL_PRODUCTS,
      orders: createInitialOrders(),
    };
    fs.writeFileSync(STORE_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function saveStore(store: StoreData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tempPath, STORE_FILE);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(password: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(':');
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function verifyEnvPasscode(submitted: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(submitted).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8')
    ) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function sanitizeImageUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  if (SAFE_UPLOAD_PATH_RE.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  const store = ensureStore();

  // Serve uploaded product images safely with strict filename and path confinement
  app.get('/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    if (!SAFE_UPLOAD_FILE_RE.test(filename)) {
      res.status(404).end();
      return;
    }
    const filePath = path.resolve(UPLOADS_DIR, filename);
    if (!filePath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).end();
      return;
    }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.status(404).end();
      return;
    }
    const ext = path.extname(filename).slice(1).toLowerCase();
    const mime = EXT_TO_MIME[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(filePath);
  });

  const requireAdmin: express.RequestHandler = (req, res, next) => {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Autenticação necessária.' });
      return;
    }
    const token = auth.slice('Bearer '.length).trim();
    if (!verifySessionToken(token)) {
      res.status(401).json({ error: 'Sessão inválida ou expirada.' });
      return;
    }
    next();
  };

  // Public Storefront Catalog
  app.get('/api/catalog', (_req, res) => {
    res.json({
      categories: store.categories,
      products: store.products,
    });
  });

  // Public Order Creation (from storefront checkout)
  app.post('/api/orders', (req, res) => {
    const body = req.body as {
      customerName?: unknown;
      customerPhone?: unknown;
      deliveryMethod?: unknown;
      paymentMethod?: unknown;
      notes?: unknown;
      items?: unknown;
    };

    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerPhone =
      typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';

    if (!customerName || !customerPhone) {
      res.status(400).json({ error: 'Informe nome e WhatsApp.' });
      return;
    }

    const validDeliveries: DeliveryMethod[] = [
      'retirada',
      'motoboy',
      'correios',
      'transportadora',
    ];
    const validPayments: PaymentMethod[] = [
      'pix',
      'credito',
      'debito',
      'dinheiro',
    ];

    const deliveryMethod = validDeliveries.includes(
      body.deliveryMethod as DeliveryMethod
    )
      ? (body.deliveryMethod as DeliveryMethod)
      : 'retirada';
    const paymentMethod = validPayments.includes(
      body.paymentMethod as PaymentMethod
    )
      ? (body.paymentMethod as PaymentMethod)
      : 'pix';

    if (!Array.isArray(body.items) || body.items.length === 0) {
      res.status(400).json({ error: 'Carrinho vazio.' });
      return;
    }

    const orderItems: Order['items'] = [];
    for (const rawItem of body.items) {
      const entry = rawItem as { productId?: unknown; quantity?: unknown };
      const productId =
        typeof entry.productId === 'string' ? entry.productId : '';
      const quantity = Number(entry.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        continue;
      }
      const product = store.products.find((p) => p.id === productId);
      if (!product) continue;

      orderItems.push({
        productId: product.id,
        name: product.name,
        categoryId: product.categoryId,
        categoryLabel: product.categoryLabel,
        quantity,
        unitPrice: product.price,
        unitCost: product.costPrice ?? Math.round(product.price * 0.54),
      });
    }

    if (orderItems.length === 0) {
      res.status(400).json({ error: 'Nenhum item válido encontrado.' });
      return;
    }

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const totalCost = orderItems.reduce(
      (sum, item) => sum + item.unitCost * item.quantity,
      0
    );
    const deliveryFee = deliveryMethod === 'motoboy' ? 5 : 0;

    const newOrder: Order = {
      id: `PED-${Math.floor(1015 + store.orders.length + Math.random() * 90)}`,
      createdAt: new Date().toISOString(),
      customerName: customerName.slice(0, 120),
      customerPhone: customerPhone.slice(0, 40),
      deliveryMethod,
      paymentMethod,
      deliveryFee,
      subtotal,
      total: subtotal + deliveryFee,
      totalCost,
      profit: subtotal - totalCost,
      status: 'Pendente',
      items: orderItems,
      notes:
        typeof body.notes === 'string' && body.notes.trim()
          ? body.notes.trim().slice(0, 400)
          : undefined,
    };

    store.orders.unshift(newOrder);
    saveStore(store);
    res.status(201).json({ order: newOrder });
  });

  // Admin Auth Status
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const needsSetup = !envPasscode && !store.adminPasswordHash;
    res.json({
      needsSetup,
      envConfigured: Boolean(envPasscode),
    });
  });

  // One-time Admin Password Setup (only when ADMIN_PASSCODE env is unset and no hash saved)
  app.post('/api/admin/setup', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode || store.adminPasswordHash) {
      res.status(403).json({
        error: 'A senha de administrador já foi configurada.',
      });
      return;
    }

    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6) {
      res.status(400).json({
        error: 'Escolha uma senha com pelo menos 6 caracteres.',
      });
      return;
    }

    store.adminPasswordHash = hashPassword(password);
    saveStore(store);
    res.json({ token: createSessionToken() });
  });

  // Admin Login
  app.post('/api/admin/login', (req, res) => {
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();

    if (!password) {
      res.status(400).json({ error: 'Informe a senha.' });
      return;
    }

    let valid = false;
    if (envPasscode) {
      valid = verifyEnvPasscode(password, envPasscode);
    } else if (store.adminPasswordHash) {
      valid = verifyScryptHash(password, store.adminPasswordHash);
    } else {
      res.status(400).json({
        error: 'Defina a senha de administrador antes de entrar.',
      });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Senha incorreta.' });
      return;
    }

    res.json({ token: createSessionToken() });
  });

  // Protected Admin Overview
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      categories: store.categories,
      products: store.products,
      orders: store.orders,
    });
  });

  // Protected Image Upload (base64 data URL or raw base64 validated by magic bytes)
  app.post(
    '/api/admin/upload-image',
    requireAdmin,
    express.json({ limit: '8mb' }),
    (req, res) => {
      const rawData =
        typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
      if (!rawData) {
        res.status(400).json({ error: 'Nenhum arquivo de imagem enviado.' });
        return;
      }

      const base64Part = rawData.includes(',')
        ? rawData.slice(rawData.indexOf(',') + 1)
        : rawData;

      let buffer: Buffer;
      try {
        buffer = Buffer.from(base64Part, 'base64');
      } catch {
        res.status(400).json({ error: 'Arquivo de imagem inválido.' });
        return;
      }

      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        res.status(400).json({
          error: 'A imagem deve ter no máximo 5 MB.',
        });
        return;
      }

      const detected = detectImageType(buffer);
      if (!detected) {
        res.status(400).json({
          error: 'Formato não suportado. Envie uma imagem JPG, PNG, WebP ou GIF.',
        });
        return;
      }

      const filename = `prod-${Date.now().toString(36)}-${crypto
        .randomBytes(6)
        .toString('hex')}.${detected.ext}`;
      const destPath = path.resolve(UPLOADS_DIR, filename);
      if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Destino de arquivo inválido.' });
        return;
      }

      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      fs.writeFileSync(destPath, buffer);
      res.status(201).json({ url: `/uploads/${filename}` });
    }
  );

  // Protected Category CRUD
  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name =
      typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const showInTopNav = Boolean(req.body?.showInTopNav);
    const previewArtwork = VALID_ARTWORKS.includes(req.body?.previewArtwork)
      ? (req.body.previewArtwork as ArtworkType)
      : 'tshirt';

    if (name.length < 2) {
      res.status(400).json({ error: 'Nome da categoria inválido.' });
      return;
    }

    const baseId = slugify(name) || `cat-${Date.now()}`;
    let id = baseId;
    let counter = 2;
    while (store.categories.some((c) => c.id === id)) {
      id = `${baseId}-${counter++}`;
    }

    const newCat: CategoryInfo = {
      id,
      name: name.slice(0, 60),
      shortName: name.slice(0, 40),
      showInTopNav,
      previewProductId: '',
      previewArtwork,
    };

    store.categories.push(newCat);
    saveStore(store);
    res.status(201).json({ category: newCat });
  });

  app.patch('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const category = store.categories.find((c) => c.id === req.params.id);
    if (!category) {
      res.status(404).json({ error: 'Categoria não encontrada.' });
      return;
    }

    const name =
      typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (name.length >= 2) {
      category.name = name.slice(0, 60);
      category.shortName = name.slice(0, 40);
      store.products.forEach((p) => {
        if (p.categoryId === category.id) {
          p.categoryLabel = category.name;
        }
      });
    }

    if (typeof req.body?.showInTopNav === 'boolean') {
      category.showInTopNav = req.body.showInTopNav;
    }

    if (VALID_ARTWORKS.includes(req.body?.previewArtwork)) {
      category.previewArtwork = req.body.previewArtwork as ArtworkType;
    }

    saveStore(store);
    res.json({ category });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const category = store.categories.find((c) => c.id === id);
    if (!category) {
      res.status(404).json({ error: 'Categoria não encontrada.' });
      return;
    }

    const productsInCategory = store.products.filter((p) => p.categoryId === id);
    const cascade = req.query.cascade === 'true';
    const moveTo =
      typeof req.query.moveTo === 'string' ? req.query.moveTo.trim() : '';

    if (productsInCategory.length > 0) {
      if (moveTo) {
        const targetCategory = store.categories.find(
          (c) => c.id === moveTo && c.id !== id
        );
        if (!targetCategory) {
          res.status(400).json({ error: 'Categoria de destino inválida.' });
          return;
        }
        store.products.forEach((p) => {
          if (p.categoryId === id) {
            p.categoryId = targetCategory.id;
            p.categoryLabel = targetCategory.name;
          }
        });
      } else if (cascade) {
        store.products = store.products.filter((p) => p.categoryId !== id);
      } else {
        res.status(409).json({
          error: 'Esta categoria possui produtos vinculados.',
          productCount: productsInCategory.length,
        });
        return;
      }
    }

    store.categories = store.categories.filter((c) => c.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Protected Product CRUD
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const categoryId =
      typeof body.categoryId === 'string' ? body.categoryId : '';
    const price = Number(body.price);
    const costPrice =
      body.costPrice !== undefined && body.costPrice !== ''
        ? Number(body.costPrice)
        : Math.round(price * 0.55);
    const originalPrice =
      body.originalPrice !== undefined && body.originalPrice !== ''
        ? Number(body.originalPrice)
        : undefined;

    const category = store.categories.find((c) => c.id === categoryId);
    if (!name || !category || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({
        error: 'Preencha nome, categoria válida e preço maior que zero.',
      });
      return;
    }

    const artwork = VALID_ARTWORKS.includes(body.artwork as ArtworkType)
      ? (body.artwork as ArtworkType)
      : category.previewArtwork || 'tshirt';

    const newProduct: Product = {
      id: `p-${Date.now().toString(36)}`,
      name: name.slice(0, 100),
      categoryId: category.id,
      categoryLabel: category.name,
      size:
        typeof body.size === 'string' && body.size.trim()
          ? body.size.trim().slice(0, 30)
          : undefined,
      price: Math.round(price * 100) / 100,
      originalPrice:
        originalPrice && Number.isFinite(originalPrice) && originalPrice > price
          ? Math.round(originalPrice * 100) / 100
          : undefined,
      costPrice:
        Number.isFinite(costPrice) && costPrice >= 0
          ? Math.round(costPrice * 100) / 100
          : Math.round(price * 0.55),
      isFeaturedOffer: Boolean(
        originalPrice && Number.isFinite(originalPrice) && originalPrice > price
      ),
      isNewArrival: Boolean(body.isNewArrival ?? true),
      artwork,
      customImageUrl: sanitizeImageUrl(body.customImageUrl),
      primaryColor: '#18181B',
      secondaryColor: '#C8A23C',
      description:
        typeof body.description === 'string' && body.description.trim()
          ? body.description.trim().slice(0, 600)
          : 'Peça importada com acabamento premium e atendimento direto pelo WhatsApp.',
      material:
        typeof body.material === 'string' && body.material.trim()
          ? body.material.trim().slice(0, 140)
          : 'Material importado selecionado',
      fit:
        typeof body.fit === 'string' && body.fit.trim()
          ? body.fit.trim().slice(0, 80)
          : 'Regular',
      inStock: body.inStock !== false,
    };

    store.products.unshift(newProduct);
    if (!category.previewProductId) {
      category.previewProductId = newProduct.id;
    }
    saveStore(store);
    res.status(201).json({ product: newProduct });
  });

  app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
    const product = store.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Produto não encontrado.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    if (typeof body.inStock === 'boolean') {
      product.inStock = body.inStock;
    }
    if (typeof body.isNewArrival === 'boolean') {
      product.isNewArrival = body.isNewArrival;
    }
    if (typeof body.name === 'string' && body.name.trim()) {
      product.name = body.name.trim().slice(0, 100);
    }
    if (typeof body.categoryId === 'string') {
      const nextCat = store.categories.find((c) => c.id === body.categoryId);
      if (nextCat) {
        product.categoryId = nextCat.id;
        product.categoryLabel = nextCat.name;
      }
    }
    if ('size' in body) {
      product.size =
        typeof body.size === 'string' && body.size.trim()
          ? body.size.trim().slice(0, 30)
          : undefined;
    }
    if (typeof body.price === 'number' && Number.isFinite(body.price) && body.price > 0) {
      product.price = Math.round(body.price * 100) / 100;
    }
    if (
      typeof body.costPrice === 'number' &&
      Number.isFinite(body.costPrice) &&
      body.costPrice >= 0
    ) {
      product.costPrice = Math.round(body.costPrice * 100) / 100;
    }
    if ('originalPrice' in body) {
      const rawOrig = body.originalPrice;
      const numOrig =
        rawOrig === null || rawOrig === '' ? NaN : Number(rawOrig);
      if (Number.isFinite(numOrig) && numOrig > product.price) {
        product.originalPrice = Math.round(numOrig * 100) / 100;
        product.isFeaturedOffer = true;
      } else {
        product.originalPrice = undefined;
        product.isFeaturedOffer = false;
      }
    } else if (product.originalPrice && product.originalPrice <= product.price) {
      product.originalPrice = undefined;
      product.isFeaturedOffer = false;
    }
    if (VALID_ARTWORKS.includes(body.artwork as ArtworkType)) {
      product.artwork = body.artwork as ArtworkType;
    }
    if ('customImageUrl' in body) {
      product.customImageUrl = sanitizeImageUrl(body.customImageUrl);
    }
    if (typeof body.material === 'string' && body.material.trim()) {
      product.material = body.material.trim().slice(0, 140);
    }
    if (typeof body.fit === 'string' && body.fit.trim()) {
      product.fit = body.fit.trim().slice(0, 80);
    }
    if (typeof body.description === 'string' && body.description.trim()) {
      product.description = body.description.trim().slice(0, 600);
    }

    saveStore(store);
    res.json({ product });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    store.products = store.products.filter((p) => p.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Protected Order Management (Update status or register manual sale)
  app.post('/api/admin/orders', requireAdmin, (req, res) => {
    const body = req.body as {
      customerName?: unknown;
      customerPhone?: unknown;
      productId?: unknown;
      quantity?: unknown;
      deliveryMethod?: unknown;
      paymentMethod?: unknown;
      status?: unknown;
    };

    const customerName =
      typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const customerPhone =
      typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
    const product = store.products.find((p) => p.id === body.productId);
    const quantity = Number(body.quantity);

    if (!customerName || !product || !Number.isInteger(quantity) || quantity < 1) {
      res.status(400).json({ error: 'Dados do pedido inválidos.' });
      return;
    }

    const unitCost = product.costPrice ?? Math.round(product.price * 0.55);
    const subtotal = product.price * quantity;
    const totalCost = unitCost * quantity;
    const deliveryMethod: DeliveryMethod =
      body.deliveryMethod === 'motoboy' ||
      body.deliveryMethod === 'correios' ||
      body.deliveryMethod === 'transportadora'
        ? body.deliveryMethod
        : 'retirada';
    const paymentMethod: PaymentMethod =
      body.paymentMethod === 'credito' ||
      body.paymentMethod === 'debito' ||
      body.paymentMethod === 'dinheiro'
        ? body.paymentMethod
        : 'pix';
    const status: OrderStatus =
      body.status === 'Pendente' || body.status === 'Cancelado'
        ? body.status
        : 'Concluído';
    const deliveryFee = deliveryMethod === 'motoboy' ? 5 : 0;

    const order: Order = {
      id: `PED-${Math.floor(1020 + store.orders.length + Math.random() * 80)}`,
      createdAt: new Date().toISOString(),
      customerName: customerName.slice(0, 120),
      customerPhone: customerPhone.slice(0, 40) || 'WhatsApp',
      deliveryMethod,
      paymentMethod,
      deliveryFee,
      subtotal,
      total: subtotal + deliveryFee,
      totalCost,
      profit: subtotal - totalCost,
      status,
      items: [
        {
          productId: product.id,
          name: product.name,
          categoryId: product.categoryId,
          categoryLabel: product.categoryLabel,
          quantity,
          unitPrice: product.price,
          unitCost,
        },
      ],
    };

    store.orders.unshift(order);
    saveStore(store);
    res.status(201).json({ order });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const order = store.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Pedido não encontrado.' });
      return;
    }
    const status = req.body?.status;
    if (status === 'Pendente' || status === 'Concluído' || status === 'Cancelado') {
      order.status = status;
      saveStore(store);
      res.json({ order });
      return;
    }
    res.status(400).json({ error: 'Status inválido.' });
  });

  app.delete('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const exists = store.orders.some((o) => o.id === req.params.id);
    if (!exists) {
      res.status(404).json({ error: 'Pedido não encontrado.' });
      return;
    }
    store.orders = store.orders.filter((o) => o.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.delete('/api/admin/orders', requireAdmin, (_req, res) => {
    store.orders = [];
    saveStore(store);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mateus Imports running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
