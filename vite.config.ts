import solidPlugin from '@solidjs/vite-plugin';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: [
    {
      entry: {
        index: 'src/index.ts',
        registry: 'src/registry.ts',
      },
      format: 'esm',
      platform: 'node',
      dts: true,
      clean: false,
      deps: {
        neverBundle: ['vite'],
      },
    },
    {
      entry: {
        studio: 'src/client/studio.tsx',
        frame: 'src/frame/frame.tsx',
      },
      format: 'esm',
      platform: 'browser',
      dts: false,
      clean: false,
      plugins: [solidPlugin()],
      deps: {
        alwaysBundle: [
          'lucide',
          'solid-js',
          /^solid-js\//,
          '@solidjs/web',
          /^@solidjs\/web\//,
          '@solidjs/signals',
        ],
      },
    },
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'],
  },
  lint: {
    plugins: ['oxc', 'typescript', 'unicorn', 'import'],
    jsPlugins: [
      {
        name: 'vite-plus',
        specifier: 'vite-plus/oxlint-plugin',
      },
    ],
    categories: {
      correctness: 'error',
    },
    env: {
      builtin: true,
      browser: true,
      node: true,
    },
    ignorePatterns: ['**/dist/', 'examples/'],
    rules: {
      // default
      'no-case-declarations': 'error',
      'no-empty': 'error',
      'no-fallthrough': 'error',
      'no-prototype-builtins': 'error',
      'no-redeclare': 'error',
      'no-regex-spaces': 'error',
      'no-undef': 'error',
      'no-unexpected-multiline': 'error',
      'no-useless-assignment': 'error',
      'preserve-caught-error': 'error',
      'no-array-constructor': 'error',
      'typescript/ban-ts-comment': 'error',
      'typescript/no-deprecated': 'error',
      'typescript/no-empty-object-type': 'error',
      'typescript/no-explicit-any': 'error',
      'typescript/no-namespace': 'error',
      'typescript/no-require-imports': 'error',
      'typescript/no-unnecessary-type-constraint': 'error',
      'typescript/no-unsafe-function-type': 'error',
      'vite-plus/prefer-vite-plus-imports': 'error',

      // custom
      'arrow-body-style': ['error', 'always'],
      curly: ['error', 'all'],
      'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
      'import/no-relative-parent-imports': 'error',
      'import/extensions': ['error', 'ignorePackages'],
      'no-nested-ternary': 'error',
      'sort-imports': [
        'error',
        {
          ignoreCase: true,
          ignoreDeclarationSort: true,
        },
      ],
      'typescript/consistent-type-definitions': ['error', 'type'],
      'typescript/explicit-function-return-type': 'error',
    },
    overrides: [
      {
        files: ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts'],
        rules: {
          'constructor-super': 'off',
          'getter-return': 'off',
          'no-class-assign': 'off',
          'no-const-assign': 'off',
          'no-dupe-class-members': 'off',
          'no-dupe-keys': 'off',
          'no-func-assign': 'off',
          'no-import-assign': 'off',
          'no-new-native-nonconstructor': 'off',
          'no-obj-calls': 'off',
          'no-redeclare': 'off',
          'no-setter-return': 'off',
          'no-this-before-super': 'off',
          'no-undef': 'off',
          'no-unreachable': 'off',
          'no-unsafe-negation': 'off',
          'no-var': 'error',
          'no-with': 'off',
          'prefer-const': 'error',
          'prefer-rest-params': 'error',
          'prefer-spread': 'error',
        },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: false,
    },
  },
  fmt: {
    singleQuote: true,
    sortImports: {
      groups: [
        'side_effect_style',
        'style',
        'type-builtin',
        'builtin',
        'type-external',
        'external',
        ['type-internal', 'type-subpath'],
        ['internal', 'subpath'],
        ['type-parent', 'type-sibling', 'type-index'],
        ['parent', 'sibling', 'index'],
        'unknown',
      ],
    },
    svelte: {},
    associations: [
      {
        files: ['*.svelte'],
        language: 'svelte',
      },
    ],
    ignorePatterns: ['**/dist/'],
  },
});
