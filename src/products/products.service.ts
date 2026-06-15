import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { DataSource, Repository } from 'typeorm';
import { validate as isUUID } from 'uuid';

import { Product } from '@entities/product.entity';
import { ProductImage } from '@entities/product-image.entity';
import { CreateProductDto } from '@dtos/create-product.dto';
import { UpdateProductDto } from '@dtos/update-product.dto';
import { PaginationDto } from '@dtos/pagination.dto';

@Injectable()
export class ProductsService {
  // Inicializo logger para mostrar en consola. Indico que estoy en la clase ProductsService.
  private readonly logger = new Logger('ProductsService');

  constructor(
    // Usamos el patron repository en vez de usar "product = new Product();"
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    // Uso tambien Repository para las imagenes de productos
    @InjectRepository(ProductImage)
    private readonly productImagesRepository: Repository<ProductImage>,

    // Uso dataSource para el queryRunner
    private readonly dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto) {
    try {
      // Desestructuro para obtener productDetails y asignar valor por defecto a images.
      const { images = [], ...productDetails } = createProductDto;

      // Creo la instancia del productDto a traves del patron repository y luego lo guardo en la base de datos.
      // Uso el productImagesRepository para tambien crear las imagenes de cada producto
      const product = this.productsRepository.create({
        ...productDetails,
        // Retorno images sin id.
        images: images.map((image) =>
          this.productImagesRepository.create({ url: image }),
        ),
      });

      await this.productsRepository.save(product);
      return { ...product, images };
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    const { limit = 10, offset = 0 } = paginationDto; // desestructuro el objeto paginationDto y les asigno valores por defecto en caso de no tenerlos

    const products = await this.productsRepository.find({
      take: limit,
      skip: offset,
      relations: {
        images: true,
      },
    });

    // Retorno images sin id.
    return products.map(({ images, ...rest }) => ({
      ...rest,
      images: images?.map((img) => img.url),
    }));
  }

  async findOne(term: string) {
    let product: Product | null;

    if (isUUID(term)) {
      product = await this.productsRepository.findOneBy({ id: term });
    } else {
      const queryBuilder = this.productsRepository.createQueryBuilder('prod');
      product = await queryBuilder
        .where(`UPPER(title) =:title or slug =:slug`, {
          title: term.toUpperCase(),
          slug: term.toLowerCase(),
        })
        .leftJoinAndSelect('prod.images', 'prodImages')
        .getOne();
    }

    if (!product)
      throw new NotFoundException(
        `Product with '${term}' as a term of search.`,
      );

    return product;
  }

  async findOnePlain(term: string) {
    // Usa el findOne y luego aplana las imagenes para obtener solo las url.
    const { images = [], ...rest } = await this.findOne(term);

    return {
      ...rest,
      images: images?.map((img) => img.url),
    };
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    /*
    // Desestructuro para obtener productDetails y asignar valor por defecto a images.
    //const { images = [], ...productDetails } = updateProductDto;

    const product = await this.productsRepository.preload({
      id: id,
      ...updateProductDto,
      images: [],
    });
    */

    const { images, ...toUpdate } = updateProductDto;

    const product = await this.productsRepository.preload({ id, ...toUpdate });
    if (!product)
      throw new NotFoundException(`Product with '${id}' not found.`);

    // Creo el queryRunner
    // importante hacerlo fuera del try-catch

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Query para eliminar las imagenes anteriores y luego insertar las nuevas
      if (images) {
        await queryRunner.manager.delete(ProductImage, { product: { id } });

        product.images = images.map((image) =>
          this.productImagesRepository.create({ url: image }),
        );
      }

      await queryRunner.manager.save(product);
      // await this.productsRepository.save(product);

      await queryRunner.commitTransaction();
      await queryRunner.release();
      return this.findOnePlain(id);
    } catch (error) {
      // Si hay error, hago rollback y libero el queryRunner
      await queryRunner.rollbackTransaction();
      await queryRunner.release();

      this.handleDBExceptions(error);
    }
  }

  async remove(id: string) {
    const deletedProduct = await this.productsRepository.delete({ id });

    if (deletedProduct.affected === 0)
      throw new NotFoundException(
        `There are not product with id ${id} to delete.`,
      );

    return deletedProduct;
  }

  private handleDBExceptions(error: unknown) {
    if (error instanceof Error) {
      if ('code' in error && 'detail' in error)
        if (error.code === '23505') throw new BadRequestException(error.detail);

      this.logger.error(error.message);
      throw new InternalServerErrorException(
        'Unexpected server error! Please check the logs for more details.',
      );
    }
  }

  async deleteAllProducts() {
    // TODO: restringir sólo a entorno de desarrollo
    const query = this.productsRepository.createQueryBuilder('product');

    try {
      return await query.delete().where({}).execute();
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }
}
