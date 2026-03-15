import { model, Schema } from 'mongoose';

const CategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
  },
  {
    versionKey: false,
  }
);

CategorySchema.pre('validate', function () {
  if (!this.category) {
    this.category = this.name;
  }
});

export const CategoryModel = model('Category', CategorySchema);
