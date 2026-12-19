import React, { useMemo, useState } from 'react';
import { Check, ChevronRight, Copy, ExternalLink } from 'lucide-react';
import { STORE_CONFIG, formatBRLFull, getProductById } from '../data/catalog';
import {
  AppRoute,
  CartItem,
  CustomerDetails,
  DeliveryMethod,
  PaymentMethod,
} from '../types';
import { ProductArtwork } from './ProductArtwork';

interface CheckoutViewProps {
  items: CartItem[];
  onClearCart: () => void;
  onNavigate: (route: AppRoute) => void;
}

const DELIVERY_OPTIONS: {
  id: DeliveryMethod;
  label: string;
  description: string;
  fee: number;
}[] = [
  {
    id: 'retirada',
    label: 'Retirada na loja',
    description: `Sem custo. ${STORE_CONFIG.address}`,
    fee: 0,
  },
  {
    id: 'motoboy',
    label: 'Motoboy',
    description: `Taxa fixa: ${formatBRLFull(STORE_CONFIG.motoboyFee)}`,
    fee: STORE_CONFIG.motoboyFee,
  },
  {
    id: 'correios',
    label: 'Correios',
    description: 'Valor calculado e confirmado no WhatsApp',
    fee: 0,
  },
  {
    id: 'transportadora',
    label: 'Transportadora',
    description: 'Valor calculado e confirmado no WhatsApp',
    fee: 0,
  },
];

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; hint: string }[] = [
  { id: 'pix', label: 'PIX', hint: 'Chave enviada na confirmação' },
  { id: 'credito', label: 'Cartão de crédito', hint: 'Link ou maquininha' },
  { id: 'debito', label: 'Cartão de débito', hint: 'Na retirada ou entrega' },
  { id: 'dinheiro', label: 'Dinheiro', hint: 'Informe se precisa de troco' },
];

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  onClearCart,
  onNavigate,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [delivery, setDelivery] = useState<DeliveryMethod>('retirada');
  const [payment, setPayment] = useState<PaymentMethod>('pix');
  const [customer, setCustomer] = useState<CustomerDetails>({
    name: '',
    phone: '',
    address: '',
    neighborhood: '',
    city: '',
    notes: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const populatedItems = useMemo(
    () =>
      items
        .map((item) => {
          const product = getProductById(item.productId);
          return product ? { ...item, product } : null;
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [items]
  );

  const subtotal = populatedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const selectedDelivery =
    DELIVERY_OPTIONS.find((d) => d.id === delivery) || DELIVERY_OPTIONS[0];
  const selectedPayment =
    PAYMENT_OPTIONS.find((p) => p.id === payment) || PAYMENT_OPTIONS[0];
  const total = subtotal + selectedDelivery.fee;

  const stepLabels: Record<1 | 2 | 3 | 4, string> = {
    1: 'Resumo',
    2: 'Entrega',
    3: 'Seus dados',
    4: 'Pagamento',
  };

  const needsAddress = delivery !== 'retirada';

  const whatsappMessage = useMemo(() => {
    const lines = [
      '*Novo Pedido — Mateus Imports*',
      '',
      '*Itens:*',
      ...populatedItems.map(
        ({ product, quantity }) =>
          `• ${quantity}x ${product.name}${
            product.size ? ` (Tam. ${product.size})` : ''
          } — ${formatBRLFull(product.price * quantity)}`
      ),
      '',
      `*Subtotal:* ${formatBRLFull(subtotal)}`,
      `*Entrega:* ${selectedDelivery.label}${
        selectedDelivery.fee > 0
          ? ` (${formatBRLFull(selectedDelivery.fee)})`
          : ''
      }`,
      `*Total:* ${formatBRLFull(total)}`,
      `*Pagamento:* ${selectedPayment.label}`,
      '',
      '*Cliente:*',
      `Nome: ${customer.name || '-'}`,
      `WhatsApp: ${customer.phone || '-'}`,
    ];

    if (needsAddress && (customer.address || customer.city)) {
      lines.push(
        `Endereço: ${customer.address}${
          customer.neighborhood ? `, ${customer.neighborhood}` : ''
        }${customer.city ? ` — ${customer.city}` : ''}`
      );
    }

    if (customer.notes.trim()) {
      lines.push(`Observações: ${customer.notes.trim()}`);
    }

    return lines.join('\n');
  }, [
    populatedItems,
    subtotal,
    selectedDelivery,
    total,
    selectedPayment,
    customer,
    needsAddress,
  ]);

  const whatsappUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  if (populatedItems.length === 0 && !submitted) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 min-h-[55vh]">
        <h1 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715]">
          Seu carrinho está vazio
        </h1>
        <p className="text-sm text-neutral-500 mt-2">
          Adicione peças ao carrinho antes de finalizar o pedido.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="mt-5 min-h-[44px] px-5 rounded-md bg-[#0E4D28] text-white text-sm font-semibold"
        >
          Voltar à loja
        </button>
      </div>
    );
  }

  const handleNextFromStep3 = () => {
    if (!customer.name.trim() || !customer.phone.trim()) {
      setErrorMsg('Preencha seu nome e WhatsApp para continuar.');
      return;
    }
    if (needsAddress && !customer.address.trim()) {
      setErrorMsg('Informe o endereço para entrega.');
      return;
    }
    setErrorMsg('');
    setStep(4);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-8 sm:py-12 min-h-[60vh]">
      <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-bold text-[#141715]">
        Finalizar pedido
      </h1>
      <p className="text-sm text-neutral-500 mt-2 mb-6">
        Etapa {step} de 4 — {stepLabels[step]}
      </p>

      {/* Step 1: Resumo */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {populatedItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="py-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-14 h-14 rounded overflow-hidden shrink-0 border border-neutral-200">
                    <ProductArtwork product={product} compact />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#141715] truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-neutral-500 tabular-nums">
                      {quantity} × {formatBRLFull(product.price)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#141715] tabular-nums shrink-0">
                  {formatBRLFull(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-base font-bold text-[#141715]">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatBRLFull(subtotal)}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'cart' })}
              className="min-h-[44px] px-5 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-medium text-[#141715] transition-colors"
            >
              Carrinho
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 min-h-[44px] pr-5 pl-1.5 py-1.5 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-sm font-semibold transition-colors"
            >
              <span className="w-7 h-7 rounded bg-[#C8A23C] text-[#141715] flex items-center justify-center shrink-0">
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </span>
              Continuar
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Entrega */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="space-y-3">
            {DELIVERY_OPTIONS.map((option) => {
              const isSelected = delivery === option.id;
              return (
                <label
                  key={option.id}
                  className={`flex items-start gap-3.5 p-4 rounded-md border cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-[#0E4D28] bg-[#0E4D28]/[0.03]'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value={option.id}
                    checked={isSelected}
                    onChange={() => setDelivery(option.id)}
                    className="mt-1 accent-[#0E4D28] w-4 h-4 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#141715]">
                      {option.label}
                    </p>
                    <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
                      {option.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[44px] px-5 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-medium text-[#141715] transition-colors"
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 min-h-[44px] pr-5 pl-1.5 py-1.5 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-sm font-semibold transition-colors"
            >
              <span className="w-7 h-7 rounded bg-[#C8A23C] text-[#141715] flex items-center justify-center shrink-0">
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </span>
              Continuar
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Seus dados */}
      {step === 3 && (
        <div className="space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="cust-name"
                className="block text-xs font-semibold text-neutral-700"
              >
                Nome completo *
              </label>
              <input
                id="cust-name"
                type="text"
                value={customer.name}
                onChange={(e) =>
                  setCustomer((c) => ({ ...c, name: e.target.value }))
                }
                placeholder="Seu nome"
                className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cust-phone"
                className="block text-xs font-semibold text-neutral-700"
              >
                WhatsApp / Telefone *
              </label>
              <input
                id="cust-phone"
                type="tel"
                value={customer.phone}
                onChange={(e) =>
                  setCustomer((c) => ({ ...c, phone: e.target.value }))
                }
                placeholder="(75) 99999-9999"
                className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>
          </div>

          {needsAddress && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label
                  htmlFor="cust-address"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Endereço e número *
                </label>
                <input
                  id="cust-address"
                  type="text"
                  value={customer.address}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, address: e.target.value }))
                  }
                  placeholder="Rua, número e complemento"
                  className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="cust-neighborhood"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Bairro
                </label>
                <input
                  id="cust-neighborhood"
                  type="text"
                  value={customer.neighborhood}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, neighborhood: e.target.value }))
                  }
                  placeholder="Bairro"
                  className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                />
              </div>
              <div className="sm:col-span-3 space-y-1.5">
                <label
                  htmlFor="cust-city"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Cidade / CEP
                </label>
                <input
                  id="cust-city"
                  type="text"
                  value={customer.city}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, city: e.target.value }))
                  }
                  placeholder="Cidade - UF"
                  className="w-full h-11 px-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="cust-notes"
              className="block text-xs font-semibold text-neutral-700"
            >
              Observações (opcional)
            </label>
            <textarea
              id="cust-notes"
              rows={2}
              value={customer.notes}
              onChange={(e) =>
                setCustomer((c) => ({ ...c, notes: e.target.value }))
              }
              placeholder="Algum detalhe sobre tamanho, horário ou troco"
              className="w-full p-3.5 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setStep(2);
              }}
              className="min-h-[44px] px-5 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-medium text-[#141715] transition-colors"
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={handleNextFromStep3}
              className="inline-flex items-center gap-2 min-h-[44px] pr-5 pl-1.5 py-1.5 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-sm font-semibold transition-colors"
            >
              <span className="w-7 h-7 rounded bg-[#C8A23C] text-[#141715] flex items-center justify-center shrink-0">
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </span>
              Continuar
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Pagamento & WhatsApp */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PAYMENT_OPTIONS.map((opt) => {
              const isSelected = payment === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-4 rounded-md border cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-[#0E4D28] bg-[#0E4D28]/[0.03]'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.id}
                    checked={isSelected}
                    onChange={() => setPayment(opt.id)}
                    className="mt-1 accent-[#0E4D28] w-4 h-4 shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#141715]">
                      {opt.label}
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">{opt.hint}</p>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Summary Box */}
          <div className="p-4 sm:p-5 rounded-md border border-neutral-200 bg-[#FAFAF8] space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-medium tabular-nums">
                {formatBRLFull(subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">
                Entrega ({selectedDelivery.label})
              </span>
              <span className="font-medium tabular-nums">
                {selectedDelivery.fee > 0
                  ? formatBRLFull(selectedDelivery.fee)
                  : delivery === 'retirada'
                  ? 'Grátis'
                  : 'A combinar'}
              </span>
            </div>
            <div className="pt-2 border-t border-neutral-200 flex justify-between text-base font-bold text-[#141715]">
              <span>Total</span>
              <span className="tabular-nums">{formatBRLFull(total)}</span>
            </div>
          </div>

          {submitted && (
            <div className="p-4 rounded-md border border-[#0E4D28]/30 bg-[#0E4D28]/5 space-y-2">
              <p className="text-sm font-semibold text-[#0E4D28]">
                Pedido preparado para envio no WhatsApp!
              </p>
              <p className="text-xs text-neutral-600">
                Caso a janela do WhatsApp não tenha aberto automaticamente, use o
                botão abaixo para copiar o resumo ou tente abrir novamente.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClearCart();
                  onNavigate({ view: 'home' });
                }}
                className="text-xs font-semibold text-[#0E4D28] underline"
              >
                Limpar carrinho e voltar ao início
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="min-h-[44px] px-5 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-medium text-[#141715] transition-colors"
            >
              Voltar
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setSubmitted(true);
                void fetch('/api/orders', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    customerName: customer.name,
                    customerPhone: customer.phone,
                    deliveryMethod: delivery,
                    paymentMethod: payment,
                    notes: customer.notes,
                    items: populatedItems.map((i) => ({
                      productId: i.product.id,
                      quantity: i.quantity,
                    })),
                  }),
                }).catch(() => {
                  // Order still sent via WhatsApp even if offline
                });
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-sm font-semibold transition-colors"
            >
              <span>Enviar pedido pelo WhatsApp</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-[#141715] transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#0E4D28]" />
                  Resumo copiado
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copiar resumo
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
