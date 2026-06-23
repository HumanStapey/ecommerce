import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

// Hereda todas las reglas de CreateProductDto pero las vuelve opcionales.
export class UpdateProductDto extends PartialType(CreateProductDto) {}
