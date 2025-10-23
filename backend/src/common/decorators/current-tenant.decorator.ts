import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { TenantContext } from '../../tenant/tenant.context';

export const CurrentTenant = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const tenantContext = request.tenantContext as TenantContext;
    return tenantContext?.getTenantId();
  },
);