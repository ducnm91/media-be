import { Module } from '@nestjs/common';
import { BootstrapService } from './bootstrap.service';
import { PermissionsModule } from '../permissions/permissions.module';
import { RolesModule } from '../roles/roles.module';

@Module({
  imports: [PermissionsModule, RolesModule],
  providers: [BootstrapService],
})
export class BootstrapModule {}
