import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    // Descripción para buscadores (meta description): corta, sin repetir el summary entero.
    seoDescription: z.string().max(165),
    stack: z.array(z.string()),
    role: z.string(),
    // "Production" solo con evidencia de operación real y continua.
    status: z.enum(['Production', 'Prototype', 'Laboratory', 'Proof of Concept', 'In Development', 'Planned']),
    limitations: z.array(z.string()).min(1),
    evidence: z.array(z.object({ label: z.string(), url: z.string().url() })).min(1),
    repo: z.string().url().optional(),
    demo: z.string().url().optional(),
    featured: z.boolean().default(false),
    order: z.number().default(0),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.date(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { projects, blog };
