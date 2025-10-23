import {
  Injectable,
  NestMiddleware,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantService } from './tenant.service';
import { TenantContext } from './tenant.context';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(
    private tenantService: TenantService,
    private tenantContext: TenantContext,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const tenantHeader = req.headers['x-tenant-id'] as string;
    const subdomain = this.extractSubdomain(req);

    let tenant;

    if (tenantHeader) {
      tenant = await this.tenantService.findById(tenantHeader);
    } else if (subdomain) {
      tenant = await this.tenantService.findBySubdomain(subdomain);
    } else {
      throw new BadRequestException('Tenant identifier required');
    }

    this.tenantContext.setTenantId(tenant.id);
    next();
  }

  private extractSubdomain(req: Request): string | null {
    const host = req.headers.host || req.hostname;
    if (!host) return null;

    const parts = host.split('.');
    if (parts.length >= 3) {
      return parts[0];
    }
    return null;
  }
}
