import {
  BeforeInsert,
  BeforeUpdate,
  //BeforeUpdate,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ProductImage } from '@entities/product-image.entity';

/**
 * Uso funciones nombradas para hacer el codigo mas legible.
 * Se usan funciones lazy para resolver las entidades relacionadas.
 * Esto evita problemas de dependencias circulares con TypeORM
 * cuando se compila usando SWC (que evalúa imports de forma eager).
 *
 * ⚠️ No reemplazar por imports directos.
 */
const getProductImageEntity = () =>
  require('./product-image.entity').ProductImage;

const getProductImageRelation = (productImage: ProductImage) =>
  productImage.product;

@Entity({ name: 'products' })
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

  @Column({ type: 'text', array: true, default: [] })
  sizes: string[];

  @Column({ type: 'text', array: true, default: [] })
  tags: string[];

  @Column({ type: 'text' })
  gender: string;

  @OneToMany(getProductImageEntity, getProductImageRelation, {
    cascade: true,
    eager: true,
  })
  images?: ProductImage[];

  @BeforeInsert()
  checkSlugInsert() {
    // Crea el slug en base al title si no se recibe uno
    if (!this.slug) {
      this.slug = this.title;
    }

    // Convierte el titulo y slug a minusculas, remplaza espacios por guiones bajos y quita las comillas
    this.slug = this.slug
      .toLowerCase()
      .replaceAll(' ', '-')
      .replaceAll("'", '');
  }

  @BeforeUpdate()
  checkSlugUpdate() {
    // Convierte el titulo y slug a minusculas, remplaza espacios por guiones bajos y quita las comillas
    this.slug = this.slug
      .toLowerCase()
      .replaceAll(' ', '-')
      .replaceAll("'", '');
  }
}
