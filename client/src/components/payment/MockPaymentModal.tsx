import React, { useState } from 'react';
import {
  X,
  CreditCard,
  QrCode,
  Building2,
  Banknote,
  CheckCircle2,
  ShieldCheck,
  Lock,
  ArrowRight,
} from 'lucide-react';
import api from '../../services/api';
import { PaymentMethod } from '../../types';

interface MockPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  bookingNumber: string;
  amount: number;
  onPaymentSuccess: (payment: any) => void;
}

export const MockPaymentModal: React.FC<MockPaymentModalProps> = ({
  isOpen,
  onClose,
  bookingId,
  bookingNumber,
  amount,
  onPaymentSuccess,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('shipper@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8912');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [txnResult, setTxnResult] = useState<any>(null);

  if (!isOpen) return null;

  const handlePay = async () => {
    setIsProcessing(true);
    try {
      // 1. Initialize checkout session
      const sessionRes = await api.post('/payments/checkout', {
        bookingId,
        paymentMethod: selectedMethod,
      });

      const { transactionId } = sessionRes.data.data;

      // 2. Simulate processing delay
      await new Promise((res) => setTimeout(res, 1200));

      // 3. Verify payment
      const verifyRes = await api.post('/payments/verify', {
        transactionId,
        paymentMethod: selectedMethod,
        status: 'PAID',
      });

      setTxnResult(verifyRes.data.data);
      setIsCompleted(true);
      setTimeout(() => {
        onPaymentSuccess(verifyRes.data.data);
      }, 1500);
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment processing failed. Please retry.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Gateway Header */}
        <div className="bg-slate-50 border-b border-slate-200 text-slate-900 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center font-bold text-white text-xs shadow-sm">
              TF
            </div>
            <div>
              <p className="font-bold text-xs tracking-wide flex items-center gap-1.5 text-slate-900">
                TruckFlow Pay <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              </p>
              <p className="text-[10px] text-slate-500 font-medium">Order #{bookingNumber}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-500 block uppercase font-semibold">To Pay</span>
            <span className="font-extrabold text-sm text-slate-900">₹{amount.toLocaleString()}</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5">
          {isCompleted ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-base text-slate-900">Payment Successful!</h3>
              <p className="text-xs text-slate-500">
                Transaction Ref: <span className="font-mono font-bold text-slate-700">{txnResult?.transactionId}</span>
              </p>
              <p className="text-xs text-emerald-600 font-semibold">Your booking is confirmed & dispatched!</p>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold text-slate-700 mb-3 uppercase tracking-wider">
                Select Payment Mode
              </p>

              {/* Payment Methods Selector */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setSelectedMethod('UPI')}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                    selectedMethod === 'UPI'
                      ? 'border-brand-600 bg-brand-50/70 text-brand-900 font-bold ring-1 ring-brand-600'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-brand-600" />
                  <div className="text-xs leading-tight">
                    <span>UPI / QR</span>
                    <span className="block text-[10px] text-slate-500 font-normal">GPay, PhonePe, Paytm</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMethod('CARD')}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                    selectedMethod === 'CARD'
                      ? 'border-brand-600 bg-brand-50/70 text-brand-900 font-bold ring-1 ring-brand-600'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-brand-600" />
                  <div className="text-xs leading-tight">
                    <span>Credit / Debit</span>
                    <span className="block text-[10px] text-slate-500 font-normal">Visa, Mastercard</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMethod('NET_BANKING')}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                    selectedMethod === 'NET_BANKING'
                      ? 'border-brand-600 bg-brand-50/70 text-brand-900 font-bold ring-1 ring-brand-600'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-brand-600" />
                  <div className="text-xs leading-tight">
                    <span>Net Banking</span>
                    <span className="block text-[10px] text-slate-500 font-normal">All Major Banks</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMethod('CASH_ON_DELIVERY')}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                    selectedMethod === 'CASH_ON_DELIVERY'
                      ? 'border-brand-600 bg-brand-50/70 text-brand-900 font-bold ring-1 ring-brand-600'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <Banknote className="w-4 h-4 text-brand-600" />
                  <div className="text-xs leading-tight">
                    <span>Cash on Drop</span>
                    <span className="block text-[10px] text-slate-500 font-normal">Pay at Unloading</span>
                  </div>
                </button>
              </div>

              {/* Dynamic Sub-form */}
              {selectedMethod === 'UPI' && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-4 space-y-2">
                  <label className="text-[11px] font-semibold text-slate-600">Enter UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500 font-mono"
                  />
                  <span className="text-[10px] text-slate-400 block">Or scan dynamic QR code on checkout</span>
                </div>
              )}

              {selectedMethod === 'CARD' && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-4 space-y-2 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">Expiry</label>
                      <input
                        type="text"
                        defaultValue="12/28"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600">CVV</label>
                      <input
                        type="password"
                        defaultValue="882"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Security badge */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 mb-4 px-1">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-400" /> 256-bit SSL Encrypted
                </span>
                <span>PCI-DSS Mock Gateway</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isProcessing}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={isProcessing}
                  className="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-xs font-bold text-white shadow-md shadow-brand-500/30 flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.02] disabled:opacity-50"
                >
                  {isProcessing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Pay ₹{amount.toLocaleString()}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MockPaymentModal;
