import { model, Schema } from 'mongoose';

const ProductSchema = new Schema(
  {
    product: {
      type: String,
      unique: true,
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
  },
  {
    versionKey: false,
  }
);

export const ProductModel = model('Product', ProductSchema);
