import { describe, it, expect } from 'vitest'
import { KBSchemaV1, SCHEMA_VERSION } from '../src/schema/kb-schema-v1.js'

describe('KBSchemaV1 Validation', () => {
  // Valid KB data for positive tests
  const validKBData = {
    company_overview: {
      vision: 'To revolutionize enterprise workflows',
      mission: 'Empower teams to focus on strategic work',
      values: ['Customer Success', 'Innovation'],
      organization: 'Flat structure with cross-functional teams',
    },
    products: [
      {
        name: 'ProductA',
        description: 'Enterprise solution',
        status: 'active' as const,
        roadmap: 'Q1 2026: Feature X',
      },
    ],
    technology: {
      architecture: 'Microservices on AWS',
      tech_stack: ['Node.js', 'React', 'PostgreSQL'],
    },
    operations: {
      sops: ['Incident response SOP'],
      workflows: ['Feature development workflow'],
    },
    sales_marketing: {
      icp: 'Mid-market B2B',
      pricing: '$499/month starter',
      strategy: 'Product-led growth',
    },
    projects: [
      {
        name: 'SSO Integration',
        objective: 'Implement SAML 2.0',
        status: 'active' as const,
        timeline: 'Q1 2026',
      },
    ],
    decisions: {
      log: [
        {
          decision: 'Adopt monorepo',
          date: '2025-11-15',
          owner: 'CTO',
        },
      ],
    },
    ai_notes: {
      usage_guidelines: 'Use with accuracy priority',
    },
  }

  it('should accept valid KB data', () => {
    const result = KBSchemaV1.safeParse(validKBData)
    expect(result.success).toBe(true)
  })

  it('should reject missing required company_overview field', () => {
    const invalid = { ...validKBData }
    delete (invalid as any).company_overview
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should reject missing required products field', () => {
    const invalid = { ...validKBData }
    delete (invalid as any).products
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should reject missing required technology field', () => {
    const invalid = { ...validKBData }
    delete (invalid as any).technology
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should reject invalid product status enum', () => {
    const invalid = {
      ...validKBData,
      products: [
        {
          name: 'ProductA',
          description: 'Test',
          status: 'invalid_status',
          roadmap: 'Roadmap',
        },
      ],
    }
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should reject invalid project status enum', () => {
    const invalid = {
      ...validKBData,
      projects: [
        {
          name: 'ProjectA',
          objective: 'Test',
          status: 'inactive',
          timeline: 'Q1',
        },
      ],
    }
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should accept custom sections via catchall', () => {
    const withCustom = {
      ...validKBData,
      custom_section: {
        custom_field: 'custom value',
        nested: { data: 123 },
      },
    }
    const result = KBSchemaV1.safeParse(withCustom)
    expect(result.success).toBe(true)
    if (result.success) {
      expect((result.data as any).custom_section).toBeDefined()
      expect((result.data as any).custom_section.custom_field).toBe('custom value')
    }
  })

  it('should accept multiple custom sections', () => {
    const withMultipleCustom = {
      ...validKBData,
      legal_docs: ['Terms of Service', 'Privacy Policy'],
      compliance: { certifications: ['SOC2', 'ISO27001'] },
    }
    const result = KBSchemaV1.safeParse(withMultipleCustom)
    expect(result.success).toBe(true)
  })

  it('should validate company_overview required fields', () => {
    const invalid = {
      ...validKBData,
      company_overview: {
        vision: 'Vision',
        // missing mission, values, organization
      },
    }
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should validate technology required fields', () => {
    const invalid = {
      ...validKBData,
      technology: {
        architecture: 'Architecture',
        // missing tech_stack
      },
    }
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should validate operations required fields', () => {
    const invalid = {
      ...validKBData,
      operations: {
        sops: ['SOP1'],
        // missing workflows
      },
    }
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should validate decisions.log is array of objects', () => {
    const invalid = {
      ...validKBData,
      decisions: {
        log: [
          {
            decision: 'Decision',
            date: '2025-11-15',
            // missing owner
          },
        ],
      },
    }
    const result = KBSchemaV1.safeParse(invalid)
    expect(result.success).toBe(false)
  })

  it('should export SCHEMA_VERSION constant', () => {
    expect(SCHEMA_VERSION).toBe('v1')
  })
})
