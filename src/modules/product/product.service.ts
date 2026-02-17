import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product, UnitType } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CategoryService } from '../category/category.service';

@Injectable()
export class ProductService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
        private readonly categoryService: CategoryService,
    ) { }

    async create(createProductDto: CreateProductDto): Promise<Product> {
        const { categoryId, name, ...productData } = createProductDto;

        // Check if product with name already exists
        const existingProduct = await this.productRepository.findOne({ where: { name } });
        if (existingProduct) {
            throw new BadRequestException(`Product with name "${name}" already exists`);
        }

        const category = await this.categoryService.findOne(categoryId);

        const product = this.productRepository.create({
            name,
            ...productData,
            category,
        });
        return await this.productRepository.save(product);
    }

    async findAll(categoryId?: number): Promise<Product[]> {
        const query: any = {
            relations: ['category'],
        };

        if (categoryId) {
            query.where = { category: { id: categoryId } };
        }

        return await this.productRepository.find(query);
    }

    async findOne(id: number): Promise<Product> {
        const product = await this.productRepository.findOne({
            where: { id },
            relations: ['category'],
        });
        if (!product) {
            throw new NotFoundException(`Product with ID ${id} not found`);
        }
        return product;
    }

    async update(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
        const product = await this.findOne(id);
        const { categoryId, name, ...productData } = updateProductDto;

        if (name && name !== product.name) {
            const existingProduct = await this.productRepository.findOne({ where: { name } });
            if (existingProduct) {
                throw new BadRequestException(`Product with name "${name}" already exists`);
            }
        }

        if (categoryId) {
            const category = await this.categoryService.findOne(categoryId);
            product.category = category;
        }

        Object.assign(product, { name, ...productData });
        return await this.productRepository.save(product);
    }

    async remove(id: number): Promise<void> {
        const product = await this.findOne(id);
        await this.productRepository.remove(product);
    }

    /**
     * Logic for weight-based and piece-based price calculation
     */
    calculatePrice(product: Product, quantity: number): number {
        // For both weight-based (kg/gram) and piece-based, the logic is price * quantity
        // where quantity for gram is represented as 0.5 for 500g etc.
        return Number(product.price) * quantity;
    }

    /**
     * Reduce stock after order
     */
    async reduceStock(productId: number, quantity: number): Promise<Product> {
        const product = await this.findOne(productId);

        if (product.stock < quantity) {
            throw new BadRequestException(`Insufficient stock for product ${product.name}`);
        }

        product.stock -= quantity;
        return await this.productRepository.save(product);
    }
}
