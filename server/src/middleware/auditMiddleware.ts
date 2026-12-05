import prisma from '../prisma.js';

export interface LogAuditOptions {
  adminId?: string | null;
  action: string;
  entity: string;
  entityId: string;
  details?: Record<string, any> | string;
}

export async function logAudit({
  adminId,
  action,
  entity,
  entityId,
  details,
}: LogAuditOptions) {
  try {
    const detailsString =
      typeof details === 'object' ? JSON.stringify(details) : details;

    await prisma.auditLog.create({
      data: {
        adminId: adminId || null,
        action,
        entity,
        entityId,
        details: detailsString || null,
      },
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
