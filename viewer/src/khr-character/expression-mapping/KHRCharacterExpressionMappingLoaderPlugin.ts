import type { GLTF, GLTFLoaderPlugin, GLTFParser } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { KHRCharacterExpressionMapping as MappingSchema } from '../../../../schematypes/KHRCharacterExpressionMapping.ts';
import { KHRCharacterExpressionMapping } from './KHRCharacterExpressionMapping.ts';

export class KHRCharacterExpressionMappingLoaderPlugin implements GLTFLoaderPlugin {
  readonly name = 'KHR_character_expression_mapping';
  readonly parser: GLTFParser;

  constructor(parser: GLTFParser) {
    this.parser = parser;
  }

  async afterRoot(gltf: GLTF): Promise<void> {
    const mapping = this._import(gltf);
    if (mapping !== null) {
      gltf.userData.khrCharacterExpressionMapping = mapping;
    }
  }

  public _import(gltf: GLTF): KHRCharacterExpressionMapping | null {
    const json = gltf.parser.json;
    const required = json.extensionsRequired?.includes(this.name);
    if (!json.extensionsUsed?.includes(this.name) && !required) {
      return null;
    }

    for (const dependency of ['KHR_character', 'KHR_character_expression', this.name]) {
      if (!json.extensionsUsed?.includes(dependency) || !json.extensions?.[dependency]) {
        console.warn(`Missing ${dependency} dependency`);
      }
    }

    const definition = json.extensions?.[this.name] as MappingSchema | undefined;
    const expressions = json.extensions?.KHR_character_expression?.expressions;
    if (
      !definition ||
      typeof definition !== 'object' ||
      Array.isArray(definition) ||
      !Array.isArray(expressions) ||
      expressions.length === 0
    ) {
      console.warn('Invalid expression mapping or missing native expressions. Skipping mapping.');
      if (required) {
        throw new Error('Required expression mapping is unavailable');
      }
      return null;
    }

    const nativeNames = expressions.map((entry: { name?: unknown } | null) => {
      const name = entry?.name;
      if (typeof name !== 'string' || name.length === 0) {
        console.warn('Invalid native expression name. Skipping mappings to this entry.');
        return '';
      }
      return name;
    });

    const mappingSets = this._readMappingSets(definition.expressionSetMappings, nativeNames);
    if (Object.keys(mappingSets).length === 0) {
      console.warn('No usable expression mappings. Skipping mapping.');
      if (required) {
        throw new Error('Required expression mapping is unavailable');
      }
      return null;
    }

    return new KHRCharacterExpressionMapping(
      { expressionSetMappings: mappingSets },
      nativeNames,
    );
  }

  private _readMappingSets(
    sets: MappingSchema['expressionSetMappings'] | undefined,
    nativeNames: readonly string[],
  ): MappingSchema['expressionSetMappings'] {
    const mappingSets: MappingSchema['expressionSetMappings'] = Object.create(null);
    if (!sets || typeof sets !== 'object' || Array.isArray(sets) || Object.keys(sets).length === 0) {
      console.warn('Expression mapping sets must not be empty');
      return mappingSets;
    }

    for (const [setId, set] of Object.entries(sets)) {
      if (
        setId.length === 0 ||
        !set ||
        typeof set !== 'object' ||
        Array.isArray(set) ||
        Object.keys(set).length === 0
      ) {
        console.warn('Invalid expression mapping set. Skipping.');
        continue;
      }

      const validSet: MappingSchema['expressionSetMappings'][string] = Object.create(null);
      for (const [inputName, contributions] of Object.entries(set)) {
        if (inputName.length === 0 || !Array.isArray(contributions) || contributions.length === 0) {
          console.warn('Invalid expression mapping input. Skipping.');
          continue;
        }

        const validEntries = contributions.filter(entry => {
          if (
            !entry ||
            typeof entry !== 'object' ||
            !Number.isInteger(entry.source) ||
            entry.source < 0 ||
            entry.source >= nativeNames.length ||
            !nativeNames[entry.source] ||
            !Number.isFinite(entry.weight) ||
            entry.weight < 0 ||
            entry.weight > 1
          ) {
            console.warn('Invalid expression mapping source or weight. Skipping.');
            return false;
          }
          return true;
        });

        if (validEntries.length > 0) {
          validSet[inputName] = structuredClone(validEntries);
        }
      }

      if (Object.keys(validSet).length > 0) {
        mappingSets[setId] = validSet;
      }
    }

    return mappingSets;
  }
}
