import type { KBDataV1 } from '../schema/kb-schema-v1.js';

/**
 * Demo knowledge base data for fictional startup "AcmeTech"
 */
export const demoKBData: KBDataV1 = {
  company_overview: {
    vision: 'To revolutionize enterprise workflows through intelligent automation and seamless integration.',
    mission: 'Empower teams to focus on strategic work by automating repetitive tasks and providing actionable insights through AI-driven analytics.',
    values: [
      'Customer Success First',
      'Innovation Through Collaboration',
      'Transparency and Trust',
      'Continuous Learning',
      'Sustainable Growth',
    ],
    organization: 'AcmeTech operates as a flat organization with cross-functional teams. Engineering, Product, Design, and Sales work in integrated squads aligned to customer segments. Leadership team includes CEO, CTO, CPO, and VP of Sales.',
  },

  products: [
    {
      name: 'WorkflowHub Pro',
      description: 'Enterprise workflow automation platform with AI-powered process optimization. Integrates with 200+ tools including Salesforce, Slack, Jira, and Google Workspace.',
      status: 'active',
      roadmap: 'Q1 2026: AI workflow suggestions, Q2: Advanced analytics dashboard, Q3: Mobile app release, Q4: Enterprise SSO and compliance features',
    },
    {
      name: 'DataBridge Analytics',
      description: 'Real-time data integration and visualization tool for business intelligence. Connects multiple data sources with no-code ETL pipelines.',
      status: 'active',
      roadmap: 'Q1 2026: Predictive analytics module, Q2: Custom dashboard templates, Q3: API marketplace',
    },
    {
      name: 'TeamSync AI',
      description: 'AI assistant for meeting management, action item tracking, and team collaboration. Automatically generates summaries and follow-ups.',
      status: 'planned',
      roadmap: 'Beta launch Q2 2026, General availability Q3 2026',
    },
  ],

  technology: {
    architecture: 'Microservices architecture deployed on AWS with Kubernetes orchestration. Event-driven design using Kafka for inter-service communication. React/Next.js frontend, Node.js/Python backend services, PostgreSQL and Redis for data layer. CDN via CloudFront.',
    tech_stack: [
      'Frontend: React, Next.js, TypeScript, TailwindCSS',
      'Backend: Node.js, Python, FastAPI, Express',
      'Database: PostgreSQL, Redis, MongoDB',
      'Infrastructure: AWS (EKS, RDS, S3, Lambda), Docker, Kubernetes',
      'CI/CD: GitHub Actions, ArgoCD, Terraform',
      'Monitoring: Datadog, Sentry, Grafana',
      'AI/ML: OpenAI GPT-4, LangChain, Pinecone',
    ],
  },

  operations: {
    sops: [
      'Incident Response: P0 incidents trigger immediate page to on-call engineer. Must acknowledge within 5 minutes. Create war room in Slack, update status page, post-mortem required within 48 hours.',
      'Code Review: All PRs require 2 approvals. Security-sensitive changes need security team review. CI must pass (tests, linting, security scan). Merge only during business hours unless P0 fix.',
      'Data Security: All customer data encrypted at rest and in transit. PII must be handled per GDPR/CCPA requirements. Regular security audits quarterly. Access logs reviewed monthly.',
    ],
    workflows: [
      'Feature Development: Product creates spec → Design reviews → Engineering estimates → Sprint planning → Development → QA → Staged rollout → Monitoring → Retrospective',
      'Customer Onboarding: Sales handoff → CSM introduction → Technical setup call → Implementation timeline → Weekly check-ins → Success metrics review → Expansion planning',
    ],
  },

  sales_marketing: {
    icp: 'Mid-market to enterprise B2B companies (500-5000 employees) in technology, finance, and healthcare sectors. Decision makers: VP of Operations, CTO, Head of Business Operations. Pain points: Manual processes, data silos, lack of automation, need for better insights.',
    pricing: 'Tier 1 Starter: $499/month (up to 10 users, basic features). Tier 2 Professional: $1,999/month (up to 50 users, advanced automation, API access). Tier 3 Enterprise: Custom pricing (unlimited users, dedicated support, SLA, custom integrations, SSO).',
    strategy: 'Product-led growth with freemium tier for small teams. Content marketing focused on automation ROI and case studies. Partner channel with systems integrators. Direct sales for enterprise segment. Annual contract preferred with quarterly business reviews.',
  },

  projects: [
    {
      name: 'Enterprise SSO Integration',
      objective: 'Implement SAML 2.0 and OIDC support for enterprise customers. Support Okta, Azure AD, Google Workspace, and OneLogin.',
      status: 'active',
      timeline: 'Start: Jan 2026, Target completion: Mar 2026, Phase 1: SAML (Feb), Phase 2: OIDC (Mar)',
    },
    {
      name: 'Mobile App Development',
      objective: 'Native iOS and Android apps for WorkflowHub Pro with core features: workflow monitoring, approvals, notifications, and task management.',
      status: 'active',
      timeline: 'Start: Dec 2025, Beta: May 2026, Public release: Jul 2026',
    },
    {
      name: 'AI Workflow Optimization',
      objective: 'ML model to analyze workflow patterns and suggest optimizations. Reduce manual steps by 30% through intelligent automation recommendations.',
      status: 'planned',
      timeline: 'Research phase: Q2 2026, Development: Q3 2026, Pilot: Q4 2026',
    },
  ],

  decisions: {
    log: [
      {
        decision: 'Adopt monorepo architecture using Turborepo for all product codebases to improve code sharing and reduce deployment complexity.',
        date: '2025-11-15',
        owner: 'CTO',
      },
      {
        decision: 'Migrate from REST to GraphQL API for WorkflowHub Pro v3.0 to reduce over-fetching and improve mobile app performance.',
        date: '2025-12-01',
        owner: 'VP Engineering',
      },
      {
        decision: 'Implement usage-based pricing tier for API access to align revenue with customer value and support developer adoption.',
        date: '2026-01-10',
        owner: 'CEO + VP Sales',
      },
      {
        decision: 'Partner with AWS as primary cloud provider with 3-year commitment in exchange for co-marketing and technical support.',
        date: '2026-01-20',
        owner: 'CTO + CFO',
      },
    ],
  },

  ai_notes: {
    usage_guidelines: 'This knowledge base contains organizational information for AcmeTech. When responding to queries: (1) Prioritize accuracy over speculation, (2) Reference specific sections when providing information, (3) Suggest contacting relevant teams for real-time updates, (4) Respect confidentiality levels indicated in sections, (5) For customer-facing responses, use professional tone aligned with brand voice.',
  },
};
