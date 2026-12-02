import type { Template } from "@/lib/variants";
import anl from "./anl";
import cf from "./cf";
import debt from "./debt";
import eq from "./eq";
import eps from "./eps";
import fs from "./fs";
import fx from "./fx";
import inv from "./inv";
import invst from "./invst";
import liabilities from "./liabilities";
import lse from "./lse";
import mgmt from "./mgmt";
import misc from "./misc";
import pship from "./pship";
import ppe from "./ppe";
import rev from "./rev";
import sec from "./sec";
import tax from "./tax";

/** Bank-derived templates, one module per chapter. Wording and numbers are original to Halden. */
export const TEMPLATES: Template[] = [...tax, ...debt, ...liabilities, ...fs, ...rev, ...inv, ...ppe, ...eq, ...eps, ...invst, ...cf, ...lse, ...anl, ...sec, ...fx, ...pship, ...mgmt, ...misc];
