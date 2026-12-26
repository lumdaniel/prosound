import { z } from 'zod';
import { EQUIPMENT_CATEGORIES, EVENT_TYPES } from './types';

/**
 * Runtime validation schemas. Every write through the repository layer is
 * validated, and backup imports are validated table-by-table.
 */

const id = z.string().min(1);
const ts = z.number().int().nonnegative();
const timestamps = { createdAt: ts, updatedAt: ts };

export const eqBandSchema = z.object({
  type: z.enum(['LCut', 'LShv', 'PEQ', 'VEQ', 'HShv', 'HCut']),
  freq: z.number().min(20).max(20000),
  gain: z.number().min(-15).max(15),
  q: z.number().min(0.3).max(10),
});

export const channelSchema = z.object({
  ch: z.number().int().min(1).max(32),
  name: z.string().max(32),
  color: z.enum(['off', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']),
  source: z.string().max(40),
  gainDb: z.number().min(-12).max(60),
  gainNotes: z.string().max(500),
  phantom: z.boolean(),
  polarity: z.boolean(),
  hpfOn: z.boolean(),
  hpfFreq: z.number().min(20).max(400),
  eq: z.object({ on: z.boolean(), bands: z.tuple([eqBandSchema, eqBandSchema, eqBandSchema, eqBandSchema]) }),
  gate: z.object({
    on: z.boolean(),
    mode: z.enum(['EXP2', 'EXP3', 'EXP4', 'GATE', 'DUCK']),
    threshold: z.number().min(-80).max(0),
    range: z.number().min(3).max(60),
    attack: z.number().min(0).max(120),
    hold: z.number().min(0.02).max(2000),
    release: z.number().min(5).max(4000),
  }),
  comp: z.object({
    on: z.boolean(),
    mode: z.enum(['COMP', 'EXP']),
    threshold: z.number().min(-60).max(0),
    ratio: z.number().min(1.1).max(100),
    knee: z.number().min(0).max(5),
    attack: z.number().min(0).max(120),
    release: z.number().min(5).max(4000),
    makeup: z.number().min(0).max(24),
  }),
  pan: z.number().min(-100).max(100),
  faderDb: z.number().min(-90).max(10),
  faderNotes: z.string().max(500),
  mute: z.boolean(),
  dca: z.array(z.number().int().min(1).max(8)),
  muteGroups: z.array(z.number().int().min(1).max(6)),
  notes: z.string().max(2000),
});

export const stageboxSchema = z.object({
  input: z.number().int().min(1).max(16),
  type: z.string().min(1),
  label: z.string().max(40),
  micModel: z.string().max(60),
  phantom: z.boolean(),
  routedToChannel: z.number().int().min(1).max(32).nullable(),
  notes: z.string().max(500),
});

export const consoleConfigSchema = z.object({
  id,
  name: z.string().trim().min(1, 'Name is required').max(80),
  description: z.string().max(2000),
  eventId: z.string().nullable().optional(),
  channels: z.array(channelSchema).length(32),
  stagebox: z.array(stageboxSchema).length(16),
  dcaNames: z.array(z.string().max(24)).length(8),
  muteGroupNames: z.array(z.string().max(24)).length(6),
  busNames: z.array(z.string().max(24)).length(16),
  ...timestamps,
});

export const presetSchema = z.object({
  id,
  name: z.string().trim().min(1, 'Preset name is required').max(60),
  category: z.string().max(40),
  description: z.string().max(1000),
  channel: channelSchema.omit({ ch: true }),
  ...timestamps,
});

const checklistItem = z.object({ id, text: z.string().max(300), done: z.boolean() });

export const eventSchema = z.object({
  id,
  name: z.string().trim().min(1, 'Event name is required').max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  time: z.string().regex(/^(\d{2}:\d{2})?$/, 'Time must be HH:MM'),
  venue: z.string().max(160),
  type: z.enum(EVENT_TYPES as [string, ...string[]]),
  status: z.enum(['planning', 'confirmed', 'completed', 'cancelled']),
  description: z.string().max(4000),
  equipment: z.array(
    z.object({
      id,
      name: z.string().max(120),
      quantity: z.number().int().min(0).max(9999),
      equipmentId: z.string().nullable().optional(),
      notes: z.string().max(500),
    }),
  ),
  inputListId: z.string().nullable().optional(),
  outputs: z.array(z.object({ id, output: z.string().max(60), destination: z.string().max(160), notes: z.string().max(500) })),
  monitorRequirements: z.string().max(4000),
  soundcheckNotes: z.string().max(8000),
  crew: z.array(z.object({ id, name: z.string().max(80), role: z.string().max(80), contact: z.string().max(120) })),
  checklist: z.array(checklistItem),
  notes: z.string().max(8000),
  ...timestamps,
});

export const inputRowSchema = z.object({
  id,
  channel: z.number().int().min(1).max(128),
  instrument: z.string().max(80),
  micType: z.string().max(60),
  micModel: z.string().max(80),
  stand: z.string().max(40),
  stagebox: z.string().max(20),
  phantom: z.boolean(),
  monitor: z.string().max(120),
  notes: z.string().max(500),
});

export const inputListSchema = z.object({
  id,
  name: z.string().trim().min(1, 'Input list name is required').max(120),
  eventId: z.string().nullable().optional(),
  venue: z.string().max(160),
  rows: z.array(inputRowSchema).max(128),
  notes: z.string().max(4000),
  ...timestamps,
});

export const soundcheckSchema = z.object({
  id,
  name: z.string().trim().min(1, 'Session name is required').max(120),
  eventId: z.string().nullable().optional(),
  completed: z.record(z.string(), z.boolean()),
  taskNotes: z.record(z.string(), z.string().max(1000)),
  notes: z.string().max(8000),
  ...timestamps,
});

export const equipmentSchema = z.object({
  id,
  name: z.string().trim().min(1, 'Equipment name is required').max(120),
  category: z.enum(EQUIPMENT_CATEGORIES as [string, ...string[]]),
  brand: z.string().max(80),
  model: z.string().max(80),
  quantity: z.number().int('Quantity must be a whole number').min(0, 'Quantity cannot be negative').max(9999),
  serial: z.string().max(120),
  condition: z.enum(['Excellent', 'Good', 'Fair', 'Needs repair', 'Out of service']),
  location: z.string().max(120),
  notes: z.string().max(4000),
  ...timestamps,
});

export const noteSchema = z.object({
  id,
  title: z.string().trim().min(1, 'Title is required').max(160),
  body: z.string().max(50000),
  tags: z.array(z.string().max(30)).max(20),
  pinned: z.boolean(),
  ...timestamps,
});

export const chatThreadSchema = z.object({
  id,
  title: z.string().max(160),
  messages: z.array(
    z.object({
      id,
      role: z.enum(['user', 'assistant']),
      content: z.string(),
      createdAt: ts,
      provider: z.enum(['offline', 'gemini', 'openai']).optional(),
      error: z.boolean().optional(),
    }),
  ),
  ...timestamps,
});

export class ValidationError extends Error {
  issues: { path: string; message: string }[];
  constructor(issues: { path: string; message: string }[]) {
    super(issues.map((i) => (i.path ? `${i.path}: ${i.message}` : i.message)).join('; '));
    this.name = 'ValidationError';
    this.issues = issues;
  }
}

/** Parse or throw a friendly ValidationError. */
export function validate<T>(schema: z.ZodType<T>, data: unknown): T {
  const r = schema.safeParse(data);
  if (!r.success) {
    throw new ValidationError(
      r.error.issues.map((i) => ({ path: i.path.map(String).join('.'), message: i.message })),
    );
  }
  return r.data;
}

/** Returns a map of field -> first error message (for forms). */
export function fieldErrors<T>(schema: z.ZodType<T>, data: unknown): Record<string, string> {
  const r = schema.safeParse(data);
  if (r.success) return {};
  const out: Record<string, string> = {};
  for (const i of r.error.issues) {
    const k = i.path.map(String).join('.') || '_';
    if (!out[k]) out[k] = i.message;
  }
  return out;
}
