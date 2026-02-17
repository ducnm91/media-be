import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateActorDto } from './create-actor.dto';
import { ActorStatus } from '../actor.entity';

export class UpdateActorDto extends PartialType(CreateActorDto) {
  @ApiPropertyOptional({
    enum: ActorStatus,
    description: 'Trạng thái: active | inactive (tùy chọn)',
  })
  @IsOptional()
  @IsEnum(ActorStatus)
  status?: ActorStatus;
}
