import data from "@/data/services.json";
import { servicesSchema } from "../schemas/service.schema";
import type { ServiceItem } from "../types/service.types";

export const services: ServiceItem[] = servicesSchema.validateSync(data);
