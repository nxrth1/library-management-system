import { IsArray, IsDateString, IsInt, IsOptional } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsOptional()
  @IsInt()
  bookId?: number;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  bookIds?: number[];

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
