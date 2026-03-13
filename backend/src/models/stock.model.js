import { model, Schema } from 'mongoose';

const StockSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      unique: true,
      required: true,
    },
    quantity: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
    },
  },
  {
    versionKey: false,
    timestamps: true,
  }
);

export const StockModel = model('Stock', StockSchema);
