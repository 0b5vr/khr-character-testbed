import type { KHRCharacterExpressionMapping as KHRCharacterExpressionMappingSchema } from '../../../../schematypes/KHRCharacterExpressionMapping.ts';

/** Holds the mapping sets and the native expression names in source index order. */
export class KHRCharacterExpressionMapping {
  public readonly mappingSets: KHRCharacterExpressionMappingSchema['expressionSetMappings'];
  public readonly nativeNames: readonly string[];

  constructor(definition: KHRCharacterExpressionMappingSchema, nativeNames: readonly string[]) {
    this.mappingSets = definition.expressionSetMappings;
    this.nativeNames = [...nativeNames];
  }
}
