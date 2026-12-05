import { v4 as uuid } from "uuid";
import { AuditLog } from "../db/models.js";

export const writeAudit = (
  userId: string | undefined,
  action: string,
  entity: string,
  entityId?: string,
  meta?: unknown
): void => {
  void AuditLog.create({
    _id: uuid(),
    userId: userId ?? null,
    action,
    entity,
    entityId: entityId ?? null,
    meta: meta ?? null,
  }).catch((err) => console.error("audit write failed", err));
};
