import type { Template } from "@/lib/variants";
import debt from "./debt";
import eq from "./eq";
import eps from "./eps";
import fs from "./fs";
import inv from "./inv";
import liabilities from "./liabilities";
import ppe from "./ppe";
import rev from "./rev";
import tax from "./tax";

/** Bank-derived templates, one module per chapter. Wording and numbers are original to Halden. */
export const TEMPLATES: Template[] = [...tax, ...debt, ...liabilities, ...fs, ...rev, ...inv, ...ppe, ...eq, ...eps];
