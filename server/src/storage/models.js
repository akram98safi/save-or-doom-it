import mongoose from 'mongoose';

const GameStateSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'current' },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const SeasonArchiveSchema = new mongoose.Schema(
  {
    season: { type: Number, required: true, unique: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const PaymentOrderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    action: { type: String, required: true },
    network: { type: String, required: true },
    nickname: { type: String, required: true },
    hatType: { type: String, default: null },
    amountUsd: { type: Number, required: true, default: 1 },
    status: { type: String, required: true, default: 'pending' }, // pending | processed
    provider: { type: String, default: 'sandbox' },
    invoiceMeta: { type: mongoose.Schema.Types.Mixed, default: {} },
    processedMeta: { type: mongoose.Schema.Types.Mixed, default: null },
    createdAtMs: { type: Number, required: true },
    processedAtMs: { type: Number, default: null },
  },
  { timestamps: true }
);

export const GameStateModel =
  mongoose.models.GameState || mongoose.model('GameState', GameStateSchema);

export const SeasonArchiveModel =
  mongoose.models.SeasonArchive || mongoose.model('SeasonArchive', SeasonArchiveSchema);

export const PaymentOrderModel =
  mongoose.models.PaymentOrder || mongoose.model('PaymentOrder', PaymentOrderSchema);
