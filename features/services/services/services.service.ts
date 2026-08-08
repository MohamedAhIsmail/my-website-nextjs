import data from "@/data/services.json";
import { servicesSchema } from "../schemas/service.schema";
import type { ServiceItem } from "../types/service";

export const services: ServiceItem[] = servicesSchema.validateSync(data);
