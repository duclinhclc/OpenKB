/**
 * Section content rendering utilities
 * Transforms section data into HTML based on section type
 * All interpolated values are HTML-escaped for defense-in-depth
 */

/** Escape HTML special characters to prevent XSS */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderSectionContent(sectionId: string, content: any): string {
  if (!content) return '<p>No content available</p>';

  switch (sectionId) {
    case 'company_overview':
      return renderKeyValue(content);
    case 'products':
    case 'projects':
      return renderTableOrList(content);
    case 'technology':
      return renderTechnology(content);
    case 'operations':
      return renderOperations(content);
    case 'sales_marketing':
      return renderKeyValue(content);
    case 'decisions':
      return renderDecisions(content);
    case 'ai_notes':
      return renderText(content);
    default:
      return renderGeneric(content);
  }
}

function renderKeyValue(content: any): string {
  if (typeof content === 'string') return `<p>${escapeHtml(content)}</p>`;

  return Object.entries(content).map(([key, value]: [string, any]) => {
    if (Array.isArray(value)) {
      return `
        <div class="key-value-section">
          <h3>${escapeHtml(formatKey(key))}</h3>
          <ul>
            ${value.map((item: any) => `<li>${escapeHtml(formatValue(item))}</li>`).join('')}
          </ul>
        </div>
      `;
    }
    return `
      <div class="key-value-pair">
        <strong>${escapeHtml(formatKey(key))}:</strong>
        <span>${escapeHtml(formatValue(value))}</span>
      </div>
    `;
  }).join('');
}

function renderTableOrList(content: any): string {
  if (Array.isArray(content)) {
    return `
      <div class="card-grid">
        ${content.map((item: any) => `
          <div class="card">
            <div class="card-title">${escapeHtml(String(item.name || item.title || 'Untitled'))}</div>
            ${item.status ? `<span class="badge badge-${getStatusBadge(item.status)}">${escapeHtml(String(item.status))}</span>` : ''}
            ${item.description ? `<p>${escapeHtml(String(item.description))}</p>` : ''}
            ${renderItemFields(item)}
          </div>
        `).join('')}
      </div>
    `;
  }
  return renderGeneric(content);
}

function renderTechnology(content: any): string {
  if (typeof content === 'string') return `<div class="text-content">${escapeHtml(content)}</div>`;

  let html = '';
  if (content.architecture) {
    html += `<div class="section-block"><h3>Architecture</h3><p>${escapeHtml(String(content.architecture))}</p></div>`;
  }
  if (content.tech_stack) {
    html += `
      <div class="section-block">
        <h3>Tech Stack</h3>
        <div class="tag-list">
          ${getTechStackItems(content.tech_stack)
            .map((tech: any) => `<span class="badge badge-primary">${escapeHtml(String(tech))}</span>`).join('')}
        </div>
      </div>
    `;
  }
  return html || renderGeneric(content);
}

function renderOperations(content: any): string {
  if (typeof content === 'string') return `<div class="text-content">${escapeHtml(content)}</div>`;

  return Object.entries(content).map(([key, value]: [string, any]) => `
    <div class="section-block">
      <h3>${escapeHtml(formatKey(key))}</h3>
      ${Array.isArray(value)
        ? `<ol>${value.map((step: any) => `<li>${escapeHtml(String(step))}</li>`).join('')}</ol>`
        : `<p>${escapeHtml(String(value))}</p>`
      }
    </div>
  `).join('');
}

function renderDecisions(content: any): string {
  if (Array.isArray(content)) {
    return `
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Decision</th>
            <th>Owner</th>
          </tr>
        </thead>
        <tbody>
          ${content.map((item: any) => `
            <tr>
              <td>${escapeHtml(String(item.date || 'N/A'))}</td>
              <td>${escapeHtml(String(item.decision || item.title || 'N/A'))}</td>
              <td>${escapeHtml(String(item.owner || item.by || 'N/A'))}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
  return renderGeneric(content);
}

function renderText(content: any): string {
  if (typeof content === 'string') {
    return `<div class="text-content">${escapeHtml(content).replace(/\n/g, '<br>')}</div>`;
  }
  return renderGeneric(content);
}

function renderGeneric(content: any): string {
  return `<pre><code>${escapeHtml(JSON.stringify(content, null, 2))}</code></pre>`;
}

// Helper functions
function formatKey(key: string): string {
  return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function formatValue(value: any): string {
  return typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
}

function getStatusBadge(status: string): string {
  return status === 'active' ? 'success' : 'warning';
}

function renderItemFields(item: any): string {
  const excludeKeys = ['name', 'title', 'status', 'description'];
  return Object.entries(item)
    .filter(([k]) => !excludeKeys.includes(k))
    .map(([k, v]) => `<div class="card-meta"><strong>${escapeHtml(String(k))}:</strong> ${escapeHtml(String(v))}</div>`)
    .join('');
}

function getTechStackItems(techStack: any): any[] {
  return Array.isArray(techStack) ? techStack : Object.values(techStack);
}
