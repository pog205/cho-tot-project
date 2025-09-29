import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Product extends Document {
  @Prop({ required: true })
  ten_san_pham: string;

  @Prop({ type: [String] })
  link_anh: string[];

  @Prop({ type: Number, required: true })
  gia: number;

  @Prop()
  so_luong_danh_gia: number;

  @Prop()
  dia_chi: string;

  @Prop()
  mo_ta: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
