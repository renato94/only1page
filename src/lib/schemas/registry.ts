import type { ProfessionId } from "@/types/only1page";
import { buildPriorities, type ProfessionSchema, type SectionPriorities } from "@/lib/schemas/types";

import { softwareEngineerSchema } from "@/lib/schemas/softwareEngineer";
import { productManagerSchema } from "@/lib/schemas/productManager";
import { projectManagerSchema } from "@/lib/schemas/projectManager";
import { uxDesignerSchema } from "@/lib/schemas/uxDesigner";
import { dataAnalystSchema } from "@/lib/schemas/dataAnalyst";
import { financialAnalystSchema } from "@/lib/schemas/financialAnalyst";
import { accountantSchema } from "@/lib/schemas/accountant";
import { marketerSchema } from "@/lib/schemas/marketer";
import { salesSchema } from "@/lib/schemas/sales";
import { lawyerSchema } from "@/lib/schemas/lawyer";
import { clinicianSchema } from "@/lib/schemas/clinician";

export type RegisteredSchema = {
  schema: ProfessionSchema;
  priorities: SectionPriorities;
};

const ALL: ProfessionSchema[] = [
  softwareEngineerSchema,
  productManagerSchema,
  projectManagerSchema,
  uxDesignerSchema,
  dataAnalystSchema,
  financialAnalystSchema,
  accountantSchema,
  marketerSchema,
  salesSchema,
  lawyerSchema,
  clinicianSchema,
];

const byId = new Map<string, RegisteredSchema>(
  ALL.map((s) => [s.id, { schema: s, priorities: buildPriorities(s.sections) }]),
);

export function listProfessionSchemas(): ProfessionSchema[] {
  return ALL;
}

export function isProfessionId(id: string): id is ProfessionId {
  return byId.has(id);
}

export function getProfessionSchema(id: ProfessionId): RegisteredSchema {
  const hit = byId.get(id);
  if (!hit) throw new Error(`Unknown profession: ${id}`);
  return hit;
}

