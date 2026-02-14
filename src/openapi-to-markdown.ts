/**
 * Chuyển OpenAPI document sang Markdown để gửi cho frontend (copy dạng text).
 */

export interface OpenApiDoc {
  info?: { title?: string; version?: string; description?: string };
  servers?: { url?: string }[];
  paths?: Record<
    string,
    Record<
      string,
      {
        summary?: string;
        requestBody?: { content?: Record<string, unknown> };
        responses?: Record<string, { description?: string }>;
      }
    >
  >;
}

export function openApiToMarkdown(document: OpenApiDoc): string {
  const lines: string[] = [];
  const title = document.info?.title ?? 'API';
  const version = document.info?.version ?? '1.0';
  lines.push(`# ${title} — ${version}`);
  lines.push('');
  if (document.info?.description) {
    lines.push(document.info.description);
    lines.push('');
  }
  lines.push('---');
  lines.push('');
  lines.push('## Base URL');
  const baseUrl = document.servers?.[0]?.url ?? 'http://localhost:3000';
  lines.push('`' + baseUrl + '`');
  lines.push('');
  lines.push('## Authentication');
  lines.push(
    'Gửi header: `Authorization: Bearer <access_token>` (lấy token từ `POST /auth/login`).',
  );
  lines.push('');
  lines.push('---');
  lines.push('');

  const paths = document.paths ?? {};
  for (const [path, methods] of Object.entries(paths)) {
    const pathObj = methods;
    for (const [method, spec] of Object.entries(pathObj)) {
      if (typeof spec !== 'object' || spec === null) continue;
      const op = spec;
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
        const contentTypes = Object.keys(op.requestBody.content);
        const contentType = contentTypes[0] ?? 'application/json';
        lines.push('- Content-Type: `' + contentType + '`');
        lines.push('');
      }
      if (op.responses) {
        lines.push('**Responses:**');
        for (const [code, r] of Object.entries(op.responses)) {
          const desc = r.description ?? '';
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
