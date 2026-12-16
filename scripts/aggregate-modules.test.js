const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateModule, validateUrl } = require('./aggregate-modules');

const VALID = {
  apiVersion: 'operator.kyma-project.io/v1beta2',
  kind: 'ModuleTemplate',
  metadata: { name: 'test-module-1.0.0' },
  spec: {
    info: {
      repository: 'https://github.com/kyma-project/test.git',
      documentation: 'https://kyma-project.io/#/test/user/README',
      icons: [{ name: 'icon', link: 'https://raw.githubusercontent.com/kyma-project/kyma/refs/heads/main/docs/assets/logo_icon.svg' }],
    },
    resources: [
      { name: 'rawManifest', link: 'https://github.com/kyma-project/test/releases/download/1.0.0/manifest.yaml' },
    ],
  },
};

test('accepts a valid ModuleTemplate', () => {
  assert.doesNotThrow(() => validateModule(VALID, 'test.yaml'));
});

test('rejects wrong kind', () => {
  assert.throws(
    () => validateModule({ ...VALID, kind: 'ClusterRoleBinding' }, 'test.yaml'),
    /kind must be/
  );
});

test('rejects wrong apiVersion', () => {
  assert.throws(
    () => validateModule({ ...VALID, apiVersion: 'v1' }, 'test.yaml'),
    /apiVersion must be/
  );
});

test('rejects missing metadata.name', () => {
  assert.throws(
    () => validateModule({ ...VALID, metadata: {} }, 'test.yaml'),
    /metadata\.name/
  );
});

test('rejects non-HTTPS URL in spec.resources', () => {
  const obj = {
    ...VALID,
    spec: { resources: [{ name: 'x', link: 'http://github.com/kyma-project/test/releases/download/1.0.0/manifest.yaml' }] },
  };
  assert.throws(() => validateModule(obj, 'test.yaml'), /must use HTTPS/);
});

test('rejects disallowed host in spec.resources', () => {
  const obj = {
    ...VALID,
    spec: { resources: [{ name: 'x', link: 'https://evil.example.com/payload.yaml' }] },
  };
  assert.throws(() => validateModule(obj, 'test.yaml'), /host not allowed/);
});

test('rejects disallowed host in spec.info.repository', () => {
  const obj = {
    ...VALID,
    spec: { info: { repository: 'https://evil.example.com/repo.git' } },
  };
  assert.throws(() => validateModule(obj, 'test.yaml'), /host not allowed/);
});

test('rejects disallowed host in spec.info.icons', () => {
  const obj = {
    ...VALID,
    spec: { info: { icons: [{ name: 'icon', link: 'https://evil.example.com/icon.svg' }] } },
  };
  assert.throws(() => validateModule(obj, 'test.yaml'), /host not allowed/);
});

test('validateUrl rejects non-HTTPS', () => {
  assert.throws(() => validateUrl('http://github.com/x', 'ctx'), /must use HTTPS/);
});

test('validateUrl rejects invalid URL', () => {
  assert.throws(() => validateUrl('not-a-url', 'ctx'), /invalid URL/);
});
