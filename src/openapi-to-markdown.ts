/**
 * Chuyển OpenAPI document sang Markdown để gửi cho frontend (copy dạng text).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function openApiToMarkdown(document: Record<string, any>): string {
  const lines: string[] = [];
  lines.push(`# ${document.info?.title ?? 'API'} — ${document.info?.version ?? '1.0'}`);
  lines.push('');
  if (document.info?.description) {
    lines.push(document.info.description);
    lines.push('');
  }
  lines.push('---');
  lines.push('');
  lines.push('## Base URL');
  lines.push('`' + (document.servers?.[0]?.url ?? 'http://localhost:3000') + '`');
  lines.push('');
  lines.push('## Authentication');
  lines.push('Gửi header: `Authorization: Bearer <access_token>` (lấy token từ `POST /auth/login`).');
  lines.push('');
  lines.push('---');
  lines.push('');

  const paths = document.paths ?? {};
  for (const [path, methods] of Object.entries(paths)) {
    const pathObj = methods as Record<string, { summary?: string; requestBody?: unknown; responses?: unknown }>;
    for (const [method, spec] of Object.entries(pathObj)) {
      if (typeof spec !== 'object' || spec === null) continue;
      const op = spec as { summary?: string; requestBody?: { content?: Record<string, { schema?: unknown }> }; responses?: Record<string, { description?: string }> };
      const summary = op.summary ?? '';
      const methodUpper = method.toUpperCase();
      lines.push(`### ${methodUpper} \`${path}\``);
      lines.push('');
      if (summary) {
        lines.push(summary);
        lines.push('');
      }
      if (op.requestBody?.content) {
        lines.push('**Request body:**');
        const contentType = Object.keys(op.requestBody.content)[0] ?? 'application/json';
        lines.push('- Content-Type: `' + contentType + '`');
        lines.push('');
      }
      if (op.responses) {
        lines.push('**Responses:**');
        for (const [code, r] of Object.entries(op.responses)) {
          const desc = (r as { description?: string }).description ?? '';
          lines.push(`- \`${code}\`: ${desc}`);
        }
        lines.push('');
      }
      lines.push('---');
      lines.push('');
    }
  }

  return lines.join('\n');
}
