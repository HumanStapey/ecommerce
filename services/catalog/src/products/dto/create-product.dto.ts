import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @Min(0)
  priceCents: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  stock?: number;

  // Acepta una URL http(s) o una ruta relativa a la raíz del sitio
  // (ej. /products/foo.jpg) para imágenes servidas localmente desde public/.
  @IsString()
  @Matches(/^(https?:\/\/|\/)\S+$/, {
    message: 'imageUrl debe ser una URL http(s) o una ruta que empiece con /',
  })
  @IsOptional()
  imageUrl?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
