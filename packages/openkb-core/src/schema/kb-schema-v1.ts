import { z } from 'zod';

/**
 * Schema for company overview section
 */
export const CompanyOverviewSchema = z.object({
  vision: z.string(),
  mission: z.string(),
  values: z.array(z.string()),
  organization: z.string(),
});

export type CompanyOverview = z.infer<typeof CompanyOverviewSchema>;

/**
 * Schema for individual product
 */
export const ProductSchema = z.object({
  name: z.string(),
  description: z.string(),
  status: z.enum(['active', 'planned', 'deprecated']),
  roadmap: z.string(),
});

export type Product = z.infer<typeof ProductSchema>;

/**
 * Schema for technology section
 */
export const TechnologySchema = z.object({
  architecture: z.string(),
  tech_stack: z.array(z.string()),
});

export type Technology = z.infer<typeof TechnologySchema>;

/**
 * Schema for operations section
 */
export const OperationsSchema = z.object({
  sops: z.array(z.string()),
  workflows: z.array(z.string()),
});

export type Operations = z.infer<typeof OperationsSchema>;

/**
 * Schema for sales and marketing section
 */
export const SalesMarketingSchema = z.object({
  icp: z.string(),
  pricing: z.string(),
  strategy: z.string(),
});

export type SalesMarketing = z.infer<typeof SalesMarketingSchema>;

/**
 * Schema for individual project
 */
export const ProjectSchema = z.object({
  name: z.string(),
  objective: z.string(),
  status: z.enum(['active', 'completed', 'planned']),
  timeline: z.string(),
});

export type Project = z.infer<typeof ProjectSchema>;

/**
 * Schema for decision log entry
 */
export const DecisionLogEntrySchema = z.object({
  decision: z.string(),
  date: z.string(),
  owner: z.string(),
});

export type DecisionLogEntry = z.infer<typeof DecisionLogEntrySchema>;

/**
 * Schema for decisions section
 */
export const DecisionsSchema = z.object({
  log: z.array(DecisionLogEntrySchema),
});

export type Decisions = z.infer<typeof DecisionsSchema>;

/**
 * Schema for AI notes section
 */
export const AiNotesSchema = z.object({
  usage_guidelines: z.string(),
});

export type AiNotes = z.infer<typeof AiNotesSchema>;

/**
 * Top-level KB schema v1
 */
export const KBSchemaV1 = z.object({
  company_overview: CompanyOverviewSchema,
  products: z.array(ProductSchema),
  technology: TechnologySchema,
  operations: OperationsSchema,
  sales_marketing: SalesMarketingSchema,
  projects: z.array(ProjectSchema),
  decisions: DecisionsSchema,
  ai_notes: AiNotesSchema,
}).catchall(z.unknown());

export type KBDataV1 = z.infer<typeof KBSchemaV1>;

/**
 * Schema version constant
 */
export const SCHEMA_VERSION = 'v1';
