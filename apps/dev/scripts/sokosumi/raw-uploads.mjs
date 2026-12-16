import { mediaType } from '../../lib/raw-upload.mjs';

// Request media types fumadocs-openapi handles itself (text/plain it sends as JSON).
const builtInMediaType =
  /^(multipart\/form-data|text\/plain|application\/(x-ndjson|x-www-form-urlencoded|octet-stream|([\w.-]+\+)?(json|xml)))$/;

/** Code samples that send the file; the library's own omit it or print a placeholder. */
function uploadSamples(method, url, types, headers) {
  const file = `file.${types[0].split('/')[1]}`;
  const note = `Content-Type: ${types.join(' or ')}`;
  return [
    {
      id: 'curl',
      label: 'cURL',
      lang: 'bash',
      source: `# ${note}
curl -X ${method} "${url}" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: ${types[0]}" \\
${headers.map(([name, value]) => `  -H "${name}: ${value}" \\\n`).join('')}  --data-binary @${file}`,
    },
    {
      id: 'js',
      label: 'JavaScript',
      lang: 'js',
      source: `// file: a File or Blob. ${note}
fetch("${url}", {
  method: "${method}",
  headers: { Authorization: \`Bearer \${token}\`, "Content-Type": file.type${headers.map(([name, value]) => `, "${name}": "${value}"`).join('')} },
  body: file
})`,
    },
    {
      id: 'python',
      label: 'Python',
      lang: 'python',
      source: `import requests

# ${note}
with open("${file}", "rb") as body:
    response = requests.request(
        "${method}",
        "${url}",
        headers={"Authorization": f"Bearer {token}", "Content-Type": "${types[0]}"${headers.map(([name, value]) => `, "${name}": "${value}"`).join('')}},
        data=body,
    )`,
    },
    // No hand-written sample for these, so hide the ones without a body.
    ...['go', 'java', 'csharp'].map((id) => ({ id, lang: id, source: false })),
  ];
}

/** The URL and headers a sample needs to satisfy the operation's required parameters. */
function requiredRequest(spec, url, parameters, type) {
  const query = new URLSearchParams();
  const headers = [];
  for (let param of parameters) {
    if (param.$ref) param = spec.components.parameters[param.$ref.split('/').pop()];
    if (!param.required) continue;
    const value = String(
      param.example ??
        param.schema?.example ??
        param.schema?.default ??
        param.schema?.enum?.[0] ??
        (param.name === 'filename' ? `file.${type.split('/')[1]}` : `YOUR_${param.name}`),
    );
    if (param.in === 'query') query.set(param.name, value);
    if (param.in === 'header') headers.push([param.name, value]);
    // curl reads {braces} as a pattern, so fill path parameters in too.
    if (param.in === 'path') url = url.replace(`{${param.name}}`, encodeURIComponent(value));
  }
  return { url: query.size ? `${url}?${query}` : url, headers };
}

/**
 * Add upload code samples to the spec and return the request media types that
 * need the raw-body adapter (lib/media-adapters.ts).
 */
export function prepareRawUploads(spec, specUrl) {
  // The spec's server is relative (/v1), which curl cannot call.
  const server = new URL(spec.servers?.[0]?.url ?? '/', specUrl).href.replace(/\/$/, '');
  const found = new Set();
  for (const [path, item] of Object.entries(spec.paths ?? {})) {
    for (const [method, operation] of Object.entries(item)) {
      let body = operation?.requestBody;
      if (body?.$ref) body = spec.components?.requestBodies?.[body.$ref.split('/').pop()];
      const types = Object.keys(body?.content ?? {});
      const raw = types
        .map(mediaType)
        .filter((type) => !builtInMediaType.test(type));
      if (raw.length === 0) continue;
      raw.forEach((type) => found.add(type));
      // An operation's parameter replaces the path's one of the same name and place.
      const parameters = [...(item.parameters ?? []), ...(operation.parameters ?? [])];
      const { url, headers } = requiredRequest(spec, server + path, parameters, raw[0]);
      operation['x-codeSamples'] ??= uploadSamples(method.toUpperCase(), url, raw, headers);
    }
  }
  return [...found].sort();
}
