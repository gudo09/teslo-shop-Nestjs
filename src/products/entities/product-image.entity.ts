import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from '@entities/product.entity';

//Uso funciones nombradas para hacer el codigo mas legible
const getProductEntity = () => Product;
const getProductImages = (product: Product) => product.images;

@Entity({ name: 'product_images' })
export class ProductImage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text')
  url: string;

  @ManyToOne(getProductEntity, getProductImages, {
    onDelete: 'CASCADE',
  })
  product: Product;
}
