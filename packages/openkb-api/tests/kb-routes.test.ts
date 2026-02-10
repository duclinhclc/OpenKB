import { describe, it, expect, beforeEach } from 'vitest'
import { createInMemoryDb, initDatabase, seedDemoKB } from '@openkb/core'
import type { DbInstance } from '@openkb/core'
import { createKBRoutes } from '../src/routes/kb-routes.js'
import { Hono } from 'hono'

describe('KB Routes', () => {
  let db: DbInstance
  let app: ReturnType<typeof createKBRoutes>

  beforeEach(async () => {
    db = createInMemoryDb()
    initDatabase(db)
    await seedDemoKB(db)
    app = createKBRoutes(db)
  })

  describe('GET /:org', () => {
    it('should return KB for existing organization', async () => {
      const response = await app.request('/default', { method: 'GET' })

      expect(response.status).toBe(200)
      const envelope = await response.json()
      expect(envelope.data).toBeDefined()
      expect(envelope.meta).toBeDefined()
      expect(envelope.data.company_overview).toBeDefined()
      expect(envelope.data.products).toBeDefined()
    })

    it('should return 404 for non-existent KB', async () => {
      const response = await app.request('/nonexistent', { method: 'GET' })

      expect(response.status).toBe(404)
      const data = await response.json()
      expect(data.error).toContain('Knowledge base not found')
    })

    it('should return JSON by default', async () => {
      const response = await app.request('/default', { method: 'GET' })

      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toContain('application/json')
    })

    it('should return YAML with format query param', async () => {
      const response = await app.request('/default?format=yaml', { method: 'GET' })

      expect(response.status).toBe(200)
      const text = await response.text()
      expect(text).toContain('data:')
      expect(text).toContain('company_overview:')
      expect(text).toContain('products:')
    })

    it('should return YAML with Accept header', async () => {
      const response = await app.request('/default', {
        method: 'GET',
        headers: {
          Accept: 'application/yaml',
        },
      })

      expect(response.status).toBe(200)
      const text = await response.text()
      expect(text).toContain('company_overview:')
    })

    it('should include full KB structure in data envelope', async () => {
      const response = await app.request('/default', { method: 'GET' })

      const envelope = await response.json()
      const kb = envelope.data
      expect(kb.company_overview).toBeDefined()
      expect(kb.products).toBeDefined()
      expect(kb.technology).toBeDefined()
      expect(kb.operations).toBeDefined()
      expect(kb.sales_marketing).toBeDefined()
      expect(kb.projects).toBeDefined()
      expect(kb.decisions).toBeDefined()
      expect(kb.ai_notes).toBeDefined()
    })

    it('should return proper error structure for 404', async () => {
      const response = await app.request('/missing', { method: 'GET' })

      expect(response.status).toBe(404)
      const data = await response.json()
      expect(data).toHaveProperty('error')
      expect(typeof data.error).toBe('string')
    })
  })

  describe('GET /:org/sections/:section', () => {
    it('should return section for existing KB and section', async () => {
      const response = await app.request('/default/sections/products', {
        method: 'GET',
      })

      expect(response.status).toBe(200)
      const envelope = await response.json()
      const section = envelope.data
      expect(Array.isArray(section)).toBe(true)
      expect(section.length).toBeGreaterThan(0)
    })

    it('should return 404 for non-existent section', async () => {
      const response = await app.request('/default/sections/invalid_section', {
        method: 'GET',
      })

      expect(response.status).toBe(404)
      const data = await response.json()
      expect(data.error).toContain('Section not found')
    })

    it('should return 404 for non-existent KB', async () => {
      const response = await app.request('/nonexistent/sections/products', {
        method: 'GET',
      })

      expect(response.status).toBe(404)
      const data = await response.json()
      expect(data.error).toContain('Section not found')
    })

    it('should return JSON section by default', async () => {
      const response = await app.request('/default/sections/company_overview', {
        method: 'GET',
      })

      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toContain('application/json')
      const envelope = await response.json()
      const section = envelope.data
      expect(section.vision).toBeDefined()
      expect(section.mission).toBeDefined()
    })

    it('should return YAML section with format param', async () => {
      const response = await app.request(
        '/default/sections/company_overview?format=yaml',
        { method: 'GET' }
      )

      expect(response.status).toBe(200)
      const text = await response.text()
      expect(text).toContain('vision:')
      expect(text).toContain('mission:')
    })

    it('should return YAML section with Accept header', async () => {
      const response = await app.request('/default/sections/products', {
        method: 'GET',
        headers: {
          Accept: 'text/yaml',
        },
      })

      expect(response.status).toBe(200)
      const text = await response.text()
      expect(text).toContain('name:')
    })

    it('should return different sections correctly', async () => {
      const overviewResponse = await app.request(
        '/default/sections/company_overview',
        { method: 'GET' }
      )
      const productsResponse = await app.request('/default/sections/products', {
        method: 'GET',
      })

      const overviewEnv = await overviewResponse.json()
      const productsEnv = await productsResponse.json()

      expect(overviewEnv.data).toHaveProperty('vision')
      expect(Array.isArray(productsEnv.data)).toBe(true)
    })

    it('should handle section keys with underscores', async () => {
      const response = await app.request(
        '/default/sections/sales_marketing',
        { method: 'GET' }
      )

      expect(response.status).toBe(200)
      const envelope = await response.json()
      const section = envelope.data
      expect(section.icp).toBeDefined()
      expect(section.pricing).toBeDefined()
    })

    it('should return proper error structure', async () => {
      const response = await app.request('/default/sections/missing', {
        method: 'GET',
      })

      expect(response.status).toBe(404)
      const data = await response.json()
      expect(data).toHaveProperty('error')
      expect(typeof data.error).toBe('string')
    })
  })

  describe('Content negotiation', () => {
    it('should prefer query param over Accept header', async () => {
      const response = await app.request('/default?format=yaml', {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      })

      const text = await response.text()
      expect(text).toContain('company_overview:')
    })

    it('should handle conflicting preferences', async () => {
      const response = await app.request('/default', {
        method: 'GET',
        headers: {
          Accept: 'text/yaml, application/json;q=0.9, */*;q=0.8',
        },
      })

      const text = await response.text()
      expect(text).toContain('company_overview:')
    })
  })

  describe('Multiple KBs', () => {
    it('should isolate data between KBs', async () => {
      const { createKB, importKB } = await import('@openkb/core')

      createKB(db, 'kb1', 'Knowledge Base 1')
      createKB(db, 'kb2', 'Knowledge Base 2')

      const testData = {
        company_overview: {
          vision: 'Vision for KB1',
          mission: 'Mission',
          values: [],
          organization: 'Org',
        },
        products: [],
        technology: { architecture: 'Arch', tech_stack: [] },
        operations: { sops: [], workflows: [] },
        sales_marketing: { icp: 'ICP', pricing: 'Price', strategy: 'Strat' },
        projects: [],
        decisions: { log: [] },
        ai_notes: { usage_guidelines: 'Guide' },
      }

      await importKB(db, 'kb1', testData, 'json')

      const kb1Response = await app.request('/kb1/sections/company_overview', {
        method: 'GET',
      })
      const kb1Env = await kb1Response.json()

      expect(kb1Env.data.vision).toBe('Vision for KB1')
    })
  })
})
