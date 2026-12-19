export type CategoryId = string;

export type ArtworkType =
  | 'hoodie'
  | 'tshirt'
  | 'oversized'
  | 'polo'
  | 'short-tactel'
  | 'short-sarja'
  | 'short-linho'
  | 'short-beach'
  | 'pants-tailored'
  | 'pants-jeans'
  | 'pants-jogger'
  | 'watch-hublot'
  | 'watch-invicta'
  | 'watch-diesel'
  | 'bracelet-leather'
  | 'bracelet-beads'
  | 'belt';

export interface Product {
  id: string;
  name: string;
  categoryId: CategoryId;
  categoryLabel: string;
  size?: string;
  price: number;
  originalPrice?: number;
  costPrice?: number;
  isFeaturedOffer?: boolean;
  isNewArrival?: boolean;
  artwork: ArtworkType;
  customImageUrl?: string;
  primaryColor: string;
  secondaryColor?: string;
  accentLabel?: string;
  description: string;
  material: string;
  fit: string;
  inStock: boolean;
}

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortName: string;
  showInTopNav: boolean;
  previewProductId: string;
  previewArtwork?: ArtworkType;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type DeliveryMethod = 'retirada' | 'motoboy' | 'correios' | 'transportadora';

export type PaymentMethod = 'pix' | 'credito' | 'debito' | 'dinheiro';

export type OrderStatus = 'Pendente' | 'Concluído' | 'Cancelado';

export interface OrderItem {
  productId: string;
  name: string;
  categoryId: string;
  categoryLabel: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  deliveryFee: number;
  subtotal: number;
  total: number;
  totalCost: number;
  profit: number;
  status: OrderStatus;
  items: OrderItem[];
  notes?: string;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  neighborhood: string;
  city: string;
  notes: string;
}

export type AppRoute =
  | { view: 'home' }
  | { view: 'category'; categoryId: CategoryId }
  | { view: 'offers' }
  | { view: 'arrivals' }
  | { view: 'all' }
  | { view: 'search'; query: string }
  | { view: 'product'; productId: string }
  | { view: 'cart' }
  | { view: 'checkout' }
  | { view: 'admin' };
