import { generateFiles } from 'fumadocs-openapi';
import { createOpenAPI } from 'fumadocs-openapi/server';
import { mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

const specUrl = 'https://api.sokosumi.com/v1/openapi.json';
const specSnapshotPath = './content/sokosumi/openapi.json';
const mediaTypesPath = './lib/media-types.generated.json';

// Request media types fumadocs-openapi can encode without help.
const builtInMediaType =
  /^(multipart\/form-data|application\/(x-ndjson|x-www-form-urlencoded|octet-stream|([\w.-]+\+)?(json|xml)))$/;

/** Request media types that need the raw-body adapter (lib/media-adapters.ts). */
function rawMediaTypes(spec) {
  const types = Object.values(spec.paths ?? {})
    .flatMap((path) => Object.values(path))
    .flatMap((operation) => Object.keys(operation?.requestBody?.content ?? {}))
    .map((type) => type.split(';')[0].trim().toLowerCase())
    .filter((type) => !builtInMediaType.test(type));
  return [...new Set(types)].sort();
}

/**
 * Recursively find all .mdx files and convert to page paths
 */
function getAllMdxPages(dir, baseDir = dir) {
  const pages = [];
  
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    
    if (stat.isDirectory()) {
      // Recursively search subdirectories
      pages.push(...getAllMdxPages(fullPath, baseDir));
    } else if (entry.endsWith('.mdx')) {
      // Get relative path from baseDir, remove .mdx extension
      const relativePath = fullPath.replace(baseDir + '/', '').replace(/\.mdx$/, '');
      pages.push(relativePath);
    }
  }
  
  return pages.sort();
}

/**
 * Remove previously generated tag folders before regenerating. Fumadocs writes
 * files for current operations but does not delete pages for operations that
 * disappeared from the live schema, which leaves stale routes that fail builds.
 */
function cleanGeneratedOutput(outputDir) {
  mkdirSync(outputDir, { recursive: true });

  for (const entry of readdirSync(outputDir)) {
    const fullPath = join(outputDir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory() || entry === 'meta.json') {
      rmSync(fullPath, { recursive: true, force: true });
    }
  }
}

/**
 * Generate a title from HTTP method and route
 */
function generateTitle(method, route) {
  const methodMap = {
    'GET': 'Get',
    'POST': 'Create',
    'PUT': 'Update',
    'PATCH': 'Update',
    'DELETE': 'Delete'
  };
  
  const methodName = methodMap[method.toUpperCase()] || method.toUpperCase();
  
  // Check if route has parameters (e.g., {id}, {agentId})
  const hasParams = route.includes('{');
  
  // Split route into parts, keeping track of parameters
  const parts = route.split('/').filter(p => p);
  const resource = parts[0] || 'resource';
  
  // Handle nested resources (e.g., /conversations/{id}/items -> conversation items)
  if (parts.length > 2) {
    const lastPart = parts[parts.length - 1];
    // Skip parameter parts (like {id})
    const nonParamParts = parts.filter(p => !p.startsWith('{'));
    const resourceName = nonParamParts[0].charAt(0).toUpperCase() + nonParamParts[0].slice(1).replace(/s$/, '');
    const subResource = lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
    return `${methodName} ${resourceName} ${subResource}`;
  }
  
  // Handle routes with parameters (e.g., /agents/{id} -> "Get Agent by ID")
  if (hasParams && method.toUpperCase() === 'GET') {
    const resourceName = resource.charAt(0).toUpperCase() + resource.slice(1).replace(/s$/, '');
    return `${methodName} ${resourceName} by ID`;
  }
  
  // Handle routes with parameters for other methods (e.g., /agents/{id} PATCH -> "Update Agent")
  if (hasParams) {
    const resourceName = resource.charAt(0).toUpperCase() + resource.slice(1).replace(/s$/, '');
    return `${methodName} ${resourceName}`;
  }
  
  // Handle list endpoints (e.g., /agents -> "Get Agents")
  const resourceName = resource.charAt(0).toUpperCase() + resource.slice(1);
  return `${methodName} ${resourceName}`;
}

/**
 * Recursively find all .mdx files
 */
function getAllMdxFiles(dir) {
  const files = [];
  
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    
    if (stat.isDirectory()) {
      files.push(...getAllMdxFiles(fullPath));
    } else if (entry.endsWith('.mdx')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

/**
 * Update titles in generated MDX files
 */
function updateMdxTitles(outputDir) {
  const files = getAllMdxFiles(outputDir);
  let updated = 0;
  
  for (const filePath of files) {
    try {
      const content = readFileSync(filePath, 'utf-8');
      
      // Extract frontmatter
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      if (!frontmatterMatch) continue;
      
      const frontmatter = frontmatterMatch[1];
      
      // Extract method and route from _openapi section
      const methodMatch = frontmatter.match(/method:\s*(\w+)/);
      const routeMatch = frontmatter.match(/route:\s*([^\n]+)/);
      
      if (methodMatch && routeMatch) {
        const method = methodMatch[1];
        const route = routeMatch[1].trim();
        const newTitle = generateTitle(method, route);
        
        // Replace title: Unknown with the new title
        const updatedFrontmatter = frontmatter.replace(
          /title:\s*Unknown/g,
          `title: ${newTitle}`
        );
        
        const updatedContent = content.replace(
          /^---\n[\s\S]*?\n---/,
          `---\n${updatedFrontmatter}\n---`
        );
        
        writeFileSync(filePath, updatedContent);
        updated++;
      }
    } catch (error) {
      console.warn(`⚠️  Could not update title for ${filePath}:`, error.message);
    }
  }
  
  console.log(`📝 Updated titles for ${updated} files`);
}

/**
 * Generate meta.json files for navigation structure
 */
function generateMetaFiles(outputDir) {
  const apiRefDir = outputDir;
  
  // Determine subdirectories dynamically (tags translated to folders)
  const subdirs = readdirSync(apiRefDir).filter(name => {
    const fullPath = join(apiRefDir, name);
    return !name.startsWith('.') && !name.endsWith('.mdx') && !name.endsWith('.json') && statSync(fullPath).isDirectory();
  });

  // Generate main meta.json using discovered subdirs
  const mainMeta = {
    title: "API",
    icon: "Code",
    root: true,
    pages: ["index", ...subdirs]
  };
  writeFileSync(join(apiRefDir, 'meta.json'), JSON.stringify(mainMeta, null, 2));

  // Generate meta.json for each subdirectory
  for (const subdir of subdirs) {
    const subdirPath = join(apiRefDir, subdir);
    try {
      const pages = getAllMdxPages(subdirPath);
      
      const meta = {
        title: subdir.charAt(0).toUpperCase() + subdir.slice(1),
        pages: pages
      };

      writeFileSync(join(subdirPath, 'meta.json'), JSON.stringify(meta, null, 2));
      console.log(`📋 Generated meta.json for ${subdir} (${pages.length} pages)`);
    } catch (error) {
      console.warn(`⚠️  Could not generate meta.json for ${subdir}:`, error.message);
    }
  }
}

/**
 * Generate OpenAPI documentation files from Sokosumi API spec
 */
async function generateOpenAPI() {
  try {
    console.log('🚀 Generating Sokosumi API documentation...');
    console.log(`📥 Fetching spec from: ${specUrl}`);

    const outputDir = './content/sokosumi/api-reference';
    const response = await fetch(specUrl, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${specUrl}: ${response.status} ${response.statusText}`);
    }

    const spec = await response.json();
    mkdirSync('./content/sokosumi', { recursive: true });
    writeFileSync(specSnapshotPath, JSON.stringify(spec, null, 2));
    const mediaTypes = rawMediaTypes(spec);
    writeFileSync(mediaTypesPath, JSON.stringify(mediaTypes));
    console.log(`📎 Raw request media types: ${mediaTypes.join(', ') || 'none'}`);
    cleanGeneratedOutput(outputDir);

    const input = createOpenAPI({
      input: async () => ({
        [specUrl]: specSnapshotPath,
      }),
    });

    await generateFiles({
      input,
      output: outputDir,
      per: 'operation',
      groupBy: 'tag',
    });

    console.log('📝 Updating page titles...');
    updateMdxTitles(outputDir);

    console.log('📋 Generating navigation meta files...');
    generateMetaFiles(outputDir);

    console.log('✅ Sokosumi API documentation generated successfully!');
  } catch (error) {
    console.error('❌ Failed to generate API documentation:', error.message);
    process.exit(1);
  }
}

generateOpenAPI();
