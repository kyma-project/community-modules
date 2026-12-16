// Aggregate and validate all module templates from modules/ into all-modules.json
const fs = require('fs');
const path = require('path');
const glob = require('glob');
const yaml = require('js-yaml');

const MODULES_DIR = path.join(__dirname, '../modules');
const OUTPUT_FILE = path.join(__dirname, '../public/all-modules.json');

const REQUIRED_API_VERSION = 'operator.kyma-project.io/v1beta2';
const REQUIRED_KIND = 'ModuleTemplate';
const ALLOWED_URL_HOSTS = ['github.com', 'raw.githubusercontent.com', 'kyma-project.io', 'sap.github.io'];

function validateUrl(urlStr, context) {
  let parsed;
  try {
    parsed = new URL(urlStr);
  } catch {
    throw new Error(`${context}: invalid URL "${urlStr}"`);
  }
  if (parsed.protocol !== 'https:') {
    throw new Error(`${context}: URL must use HTTPS: "${urlStr}"`);
  }
  if (!ALLOWED_URL_HOSTS.some(h => parsed.hostname === h || parsed.hostname.endsWith('.' + h))) {
    throw new Error(`${context}: URL host not allowed: "${parsed.hostname}"`);
  }
}

function validateModule(obj, file) {
  if (!obj || typeof obj !== 'object') throw new Error(`${file}: not a valid YAML object`);

  if (obj.apiVersion !== REQUIRED_API_VERSION) {
    throw new Error(`${file}: apiVersion must be "${REQUIRED_API_VERSION}", got "${obj.apiVersion}"`);
  }
  if (obj.kind !== REQUIRED_KIND) {
    throw new Error(`${file}: kind must be "${REQUIRED_KIND}", got "${obj.kind}"`);
  }
  if (!obj.metadata || !obj.metadata.name) {
    throw new Error(`${file}: missing metadata.name`);
  }

  if (obj.spec) {
    if (obj.spec.info) {
      const { repository, documentation, icons } = obj.spec.info;
      if (repository) validateUrl(repository, `${file}: spec.info.repository`);
      if (documentation) validateUrl(documentation, `${file}: spec.info.documentation`);
      if (Array.isArray(icons)) {
        icons.forEach((icon, i) => {
          if (icon.link) validateUrl(icon.link, `${file}: spec.info.icons[${i}].link`);
        });
      }
    }
    if (Array.isArray(obj.spec.resources)) {
      obj.spec.resources.forEach((resource, i) => {
        if (resource.link) validateUrl(resource.link, `${file}: spec.resources[${i}].link`);
      });
    }
  }
}

function addSourceAnnotations(obj, file) {
  if (!obj.metadata) obj.metadata = {};
  if (!obj.metadata.labels) obj.metadata.labels = {};
  if (!obj.metadata.annotations) obj.metadata.annotations = {};
  // Add an annotation to indicate the source of the module (annotations don't have size limits)
  obj.metadata.annotations['source'] = 'https://kyma-project.github.io/community-modules/all-modules.yaml';
  // Add a timestamp label for tracking when the module was last updated
  obj.metadata.annotations['lastUpdated'] = new Date().toISOString();
  return obj;
}

function main() {
  const files = glob.sync(`${MODULES_DIR}/**/*.yaml`);
  const modules = [];
    for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    let doc;
    try {
      doc = yaml.load(content);
      validateModule(doc, file);
      doc = addSourceAnnotations(doc, file);
      modules.push(doc);
    } catch (e) {
      console.error(`Validation failed for ${file}:`, e.message);
      process.exit(1);
    }
  }
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(modules, null, 2));
  // Write all modules as YAML documents separated by '---'
  const yamlOutput = modules.map(m => yaml.dump(m)).join('---\n');
  fs.writeFileSync(path.join(__dirname, '../public/all-modules.yaml'), yamlOutput);
  console.log(`Aggregated ${modules.length} modules to all-modules.json and all-modules.yaml`);
}

if (require.main === module) {
  main();
}

module.exports = { validateModule, validateUrl, REQUIRED_API_VERSION, REQUIRED_KIND, ALLOWED_URL_HOSTS };
