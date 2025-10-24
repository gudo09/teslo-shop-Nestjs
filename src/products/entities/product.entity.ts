import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ProductImage } from './';

//Uso funciones nombradas para hacer el codigo mas legible
const getProductImageEntity = () => ProductImage;
const getProductImageRelation = (productImage: ProductImage) =>
  productImage.product;

@Entity()
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true })
  title: string;

  @Column({ type: 'numeric', default: 0 })
  price: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', unique: true })
  slug: string;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @OneToMany(getProductImageEntity, getProductImageRelation, {
    cascade: true,
    eager: true,
  })
  images?: ProductImage[];

  @Column({ type: 'text', array: true, default: [] })
  sizes: string[];

  @Column({ type: 'text' })
  gender: string;
}
