import { IsString, IsNotEmpty, IsOptional, IsInt } from 'class-validator';

export class CreateNoteDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsInt()
  @IsOptional()
  page?: number;
}
