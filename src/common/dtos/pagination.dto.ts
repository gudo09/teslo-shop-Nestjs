import { IsNumber, IsOptional, IsPositive, Min } from 'class-validator';

export class PaginationDto {
  @IsOptional()
  @IsPositive()
  // Lo de abajo equivale a enableImplicitConversion: true, que esta declarado en el main.ts
  //@Type(() => Number) // Conversion de tipos para los queryparams de la request
  limit?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  //@IsPositive()
  //@Type(() => Number)
  offset?: number;
}
