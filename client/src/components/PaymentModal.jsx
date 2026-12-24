import React, { useEffect, useState } from 'react';
import {
  X,
  Zap,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { api } from '../lib/api';
import { ACTION_META, HAT_LIST, NETWORK_LIST } from '../lib/constants';

export default function PaymentModal({
  actionId,
  nickname,
  onNicknameChange,
  devModeEnabled,
  confirmedOrder,
  onClose,
}) {
  const meta = ACTION_META[actionId];
  const [network, setNetwork] = useState('TON');
  const [hatType, setHatType] = useState('crown');
  const [step, setStep] = useState('configure'); // configure | invoice | success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [invoiceData, setInvoiceData] = useState(null);
  const [copied, setCopied] = useState(false);

  // Close/celebrate automatically when Socket.io confirms our order
  useEffect(() => {
    if (
      confirmedOrder &&
      invoiceData?.order?.orderId &&
      confirmedOrder.orderId === invoiceData.order.orderId
    ) {
      setStep('success');
    }
  }, [confirmedOrder, invoiceData]);

  if (!meta) return null;

  const isGood = meta.faction === 'good';

  const handleCreateInvoice = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.createPayment({
        action: actionId,
        network,
        nickname: nickname.trim() || 'Anonymous',
        hatType: actionId === 'hat' ? hatType : undefined,
      });
      setInvoiceData(res);
      setStep('invoice');
    } catch (err) {
      setError(err.message || 'Could not create invoice.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateInstant = async (existingOrderId = null) => {
    setError('');
    setLoading(true);
    try {
      await api.devSimulatePayment(
        existingOrderId
          ? { orderId: existingOrderId }
          : {
              action: actionId,
              network,
              nickname: nickname.trim() || 'Anonymous',
              hatType: actionId === 'hat' ? hatType : undefined,
            }
      );
      setStep('success');
    } catch (err) {
      setError(err.message || 'Simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#10101b] shadow-2xl">
        {/* Header */}
        <div
          className={`flex items-start justify-between border-b border-white/10 p-5 ${
            isGood
              ? 'bg-gradient-to-r from-emerald-950/70 to-cyan-950/50'
              : 'bg-gradient-to-r from-rose-950/70 to-orange-950/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/35 text-2xl">
              {meta.emoji}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">{meta.title}</h3>
                <span className="rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  $1.00
                </span>
              </div>
              <p className="text-xs text-slate-300">{meta.description}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment modal"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'configure' && (
            <div className="space-y-4">
              {/* Nickname input */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label htmlFor="sodi-nickname" className="font-semibold text-slate-200">
                    Nickname (optional)
                  </label>
                  <span className="font-mono text-[10px] text-slate-400">
                    {nickname.length}/20
                  </span>
                </div>
                <input
                  id="sodi-nickname"
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => onNicknameChange(e.target.value)}
                  placeholder="e.g. EvilAlex or CryptoMom"
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-sky-400/60"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Displayed on the Battle Feed &amp; Leaderboards. URLs and profanity are filtered.
                </p>
              </div>

              {/* Hat selector */}
              {actionId === 'hat' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                    Choose a Hat / Crown
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {HAT_LIST.map((h) => {
                      const active = hatType === h.id;
                      return (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setHatType(h.id)}
                          className={`flex flex-col items-center rounded-xl border px-2 py-2.5 text-xs transition ${
                            active
                              ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                              : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <span className="text-xl">{h.emoji}</span>
                          <span className="mt-1 text-[10px] font-semibold">{h.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Low-fee network selector */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                  Select Low-Fee USDT Network
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {NETWORK_LIST.map((net) => {
                    const selected = network === net.id;
                    return (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => setNetwork(net.id)}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          selected
                            ? `bg-gradient-to-br ${net.color} ring-1 ring-white/30`
                            : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                        }`}
                      >
                        <div className="text-xs font-bold text-white">{net.label}</div>
                        <div className="mt-0.5 text-[10px] text-slate-300">{net.fee}</div>
                        <div className="text-[10px] text-slate-400">{net.speed}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleCreateInvoice}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition active:scale-[0.99] disabled:opacity-50 ${
                    isGood
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110'
                      : 'bg-gradient-to-r from-rose-600 to-orange-500 hover:brightness-110'
                  }`}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Pay $1.00 via {network} USDT
                </button>

                {devModeEnabled && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSimulateInstant(null)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-50"
                  >
                    <Zap className="h-4 w-4" />
                    Dev Test Mode: Simulate $1 Payment Instantly
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 'invoice' && invoiceData && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Order ID</span>
                  <span className="font-mono text-[10px] text-slate-200">
                    {invoiceData.order.orderId}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-slate-400">
                  <span>Amount</span>
                  <span className="font-mono text-sm font-bold text-emerald-300">
                    $1.00 USDT ({invoiceData.order.network})
                  </span>
                </div>

                {invoiceData.invoice.payUrl ? (
                  <a
                    href={invoiceData.invoice.payUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-400"
                  >
                    Open {invoiceData.invoice.provider.toUpperCase()} Checkout
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                    <div className="text-[11px] text-amber-200/90">
                      {invoiceData.invoice.message}
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/50 px-3 py-2">
                      <span className="truncate font-mono text-[10px] text-slate-300">
                        {invoiceData.invoice.depositAddress}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(invoiceData.invoice.depositAddress)}
                        className="shrink-0 text-slate-300 hover:text-white"
                        aria-label="Copy deposit address"
                      >
                        {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
                <span>Listening for webhook confirmation...</span>
              </div>

              {devModeEnabled && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSimulateInstant(invoiceData.order.orderId)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/30 disabled:opacity-50"
                >
                  <Zap className="h-4 w-4" />
                  Simulate Webhook Confirmation Now
                </button>
              )}

              <button
                type="button"
                onClick={() => setStep('configure')}
                className="w-full text-center text-xs text-slate-400 hover:text-slate-200"
              >
                ← Back to options
              </button>
            </div>
          )}

          {step === 'success' && (
            <div className="space-y-4 py-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                <ShieldCheck className="h-9 w-9" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white">Action Unleashed!</h4>
                <p className="mt-1 text-xs text-slate-300">
                  Everyone online just witnessed your <span className="font-bold text-white">{meta.title}</span> in real time.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/25"
              >
                Return to Arena
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
