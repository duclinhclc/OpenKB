import { describe, it, expect, beforeEach } from 'vitest'
import { createInMemoryDb, initDatabase } from '../src/db/index.js'
import type { DbInstance } from '../src/db/connection.js'
import {
  trackChange,
  getChanges,
  getRecentChanges,
} from '../src/services/change-tracker.js'
import { createKB } from '../src/services/kb-service.js'

describe('Change Tracker', () => {
  let db: DbInstance
  const kbId = 'test-kb'

  beforeEach(() => {
    db = createInMemoryDb()
    initDatabase(db)
    createKB(db, kbId, 'Test KB')
  })

  describe('trackChange', () => {
    it('should create a change record', () => {
      trackChange(db, kbId, 'create', null, 'Created KB')

      const changes = getChanges(db, kbId)
      expect(changes.length).toBeGreaterThan(0)
    })

    it('should store change type', () => {
      trackChange(db, kbId, 'create', null, 'Created KB')
      trackChange(db, kbId, 'update', 'products', 'Updated products')
      trackChange(db, kbId, 'delete', 'company_overview', 'Deleted section')

      const changes = getChanges(db, kbId)
      const types = changes.map((c) => c.type)

      expect(types).toContain('create')
      expect(types).toContain('update')
      expect(types).toContain('delete')
    })

    it('should store section field', () => {
      trackChange(db, kbId, 'update', 'products', 'Updated products')

      const changes = getChanges(db, kbId)
      const change = changes.find((c) => c.detail === 'Updated products')

      expect(change?.section).toBe('products')
    })

    it('should allow null section', () => {
      trackChange(db, kbId, 'create', null, 'Created KB')

      const changes = getChanges(db, kbId)
      const change = changes.find((c) => c.detail === 'Created KB')

      expect(change?.section).toBeNull()
    })

    it('should store detail message', () => {
      const detail = 'Custom detail message'
      trackChange(db, kbId, 'update', 'section', detail)

      const changes = getChanges(db, kbId)
      const change = changes.find((c) => c.detail === detail)

      expect(change).toBeDefined()
    })

    it('should record timestamp', () => {
      const beforeTrack = new Date()
      trackChange(db, kbId, 'create', null, 'Created KB')
      const afterTrack = new Date()

      const changes = getChanges(db, kbId)
      const change = changes[changes.length - 1]

      expect(change.timestamp.getTime()).toBeGreaterThanOrEqual(beforeTrack.getTime())
      expect(change.timestamp.getTime()).toBeLessThanOrEqual(afterTrack.getTime())
    })

    it('should optionally store source', () => {
      trackChange(db, kbId, 'import', null, 'Imported data', 'api')

      const changes = getChanges(db, kbId)
      const change = changes.find((c) => c.detail === 'Imported data')

      expect(change?.source).toBe('api')
    })

    it('should default source to null', () => {
      trackChange(db, kbId, 'create', null, 'Created KB')

      const changes = getChanges(db, kbId)
      const change = changes.find((c) => c.detail === 'Created KB')

      expect(change?.source).toBeNull()
    })
  })

  describe('getChanges', () => {
    it('should return all changes for KB', () => {
      trackChange(db, kbId, 'create', null, 'Change 1')
      trackChange(db, kbId, 'update', 'section', 'Change 2')
      trackChange(db, kbId, 'delete', 'section', 'Change 3')

      const changes = getChanges(db, kbId)
      expect(changes.length).toBeGreaterThanOrEqual(3)
    })

    it('should return changes in reverse chronological order', () => {
      trackChange(db, kbId, 'create', null, 'First')
      trackChange(db, kbId, 'update', 'section', 'Second')
      trackChange(db, kbId, 'delete', 'section', 'Third')

      const changes = getChanges(db, kbId)
      const lastThree = changes.slice(0, 3)

      expect(lastThree[0].detail).toBe('Third')
      expect(lastThree[1].detail).toBe('Second')
      expect(lastThree[2].detail).toBe('First')
    })

    it('should filter by section', () => {
      trackChange(db, kbId, 'update', 'products', 'Updated products')
      trackChange(db, kbId, 'update', 'company_overview', 'Updated overview')
      trackChange(db, kbId, 'update', 'products', 'Updated again')

      const productChanges = getChanges(db, kbId, { section: 'products' })
      const overviewChanges = getChanges(db, kbId, { section: 'company_overview' })

      expect(productChanges.every((c) => c.section === 'products')).toBe(true)
      expect(overviewChanges.every((c) => c.section === 'company_overview')).toBe(true)
      expect(productChanges.length).toBeGreaterThanOrEqual(2)
    })

    it('should filter by since timestamp', async () => {
      trackChange(db, kbId, 'create', null, 'Change 1')

      await new Promise((resolve) => setTimeout(resolve, 10))
      const since = new Date()
      await new Promise((resolve) => setTimeout(resolve, 10))

      trackChange(db, kbId, 'update', 'section', 'Change 2')

      const changes = getChanges(db, kbId, { since })
      const allChanges = getChanges(db, kbId)

      expect(changes.length).toBeLessThan(allChanges.length)
      expect(changes.every((c) => c.timestamp >= since)).toBe(true)
    })

    it('should apply limit', () => {
      for (let i = 0; i < 10; i++) {
        trackChange(db, kbId, 'create', null, `Change ${i}`)
      }

      const limited = getChanges(db, kbId, { limit: 3 })
      expect(limited.length).toBeLessThanOrEqual(3)
    })

    it('should apply multiple filters together', async () => {
      trackChange(db, kbId, 'update', 'products', 'Change 1')
      trackChange(db, kbId, 'update', 'company_overview', 'Change 2')

      const since = new Date()
      await new Promise((resolve) => setTimeout(resolve, 10))

      trackChange(db, kbId, 'update', 'products', 'Change 3')

      const changes = getChanges(db, kbId, {
        section: 'products',
        since,
        limit: 5,
      })

      expect(changes.every((c) => c.section === 'products')).toBe(true)
      expect(changes.every((c) => c.timestamp >= since)).toBe(true)
    })

    it('should return empty for non-existent KB', () => {
      const changes = getChanges(db, 'nonexistent-kb')
      expect(changes).toEqual([])
    })

    it('should separate changes by KB', () => {
      const other = 'other-kb'
      createKB(db, other, 'Other KB')

      trackChange(db, kbId, 'create', null, 'Test KB change')
      trackChange(db, other, 'create', null, 'Other KB change')

      const testChanges = getChanges(db, kbId)
      const otherChanges = getChanges(db, other)

      expect(testChanges.every((c) => c.kbId === kbId)).toBe(true)
      expect(otherChanges.every((c) => c.kbId === other)).toBe(true)
    })
  })

  describe('getRecentChanges', () => {
    it('should return recent changes with default limit', () => {
      for (let i = 0; i < 50; i++) {
        trackChange(db, kbId, 'create', null, `Change ${i}`)
      }

      const recent = getRecentChanges(db, kbId)
      expect(recent.length).toBeLessThanOrEqual(20)
    })

    it('should respect custom limit', () => {
      for (let i = 0; i < 30; i++) {
        trackChange(db, kbId, 'create', null, `Change ${i}`)
      }

      const recent = getRecentChanges(db, kbId, 5)
      expect(recent.length).toBeLessThanOrEqual(5)
    })

    it('should return most recent changes first', () => {
      for (let i = 0; i < 5; i++) {
        trackChange(db, kbId, 'create', null, `Change ${i}`)
      }

      const recent = getRecentChanges(db, kbId, 3)
      expect(recent.length).toEqual(3)
      expect(recent[0].detail).toBe('Change 4')
      expect(recent[1].detail).toBe('Change 3')
      expect(recent[2].detail).toBe('Change 2')
    })
  })

  describe('Change record structure', () => {
    it('should have required fields', () => {
      trackChange(db, kbId, 'test', 'section', 'message')

      const changes = getChanges(db, kbId)
      const change = changes[0]

      expect(change).toHaveProperty('id')
      expect(change).toHaveProperty('kbId')
      expect(change).toHaveProperty('type')
      expect(change).toHaveProperty('section')
      expect(change).toHaveProperty('detail')
      expect(change).toHaveProperty('timestamp')
      expect(change).toHaveProperty('source')
    })

    it('should have correct field types', () => {
      trackChange(db, kbId, 'test', 'section', 'message', 'source')

      const changes = getChanges(db, kbId)
      const change = changes[0]

      expect(typeof change.id).toBe('number')
      expect(typeof change.kbId).toBe('string')
      expect(typeof change.type).toBe('string')
      expect(typeof change.section).toBe('string')
      expect(typeof change.detail).toBe('string')
      expect(change.timestamp).toBeInstanceOf(Date)
      expect(typeof change.source).toBe('string')
    })
  })
})
