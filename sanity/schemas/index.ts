import { projectSchema } from "./project";
import { locationSchema } from "./location";
import { homepageSchema } from "./homepage";
import { siteSettingsSchema } from "./siteSettings";

export const schemaTypes = [
  projectSchema,
  locationSchema,
  homepageSchema,
  siteSettingsSchema,
];
