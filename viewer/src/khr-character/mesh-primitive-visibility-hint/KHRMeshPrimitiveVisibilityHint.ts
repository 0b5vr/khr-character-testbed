import type { Object3D } from 'three';
import type { KHRMeshPrimitiveVisibilityHintItem } from './KHRMeshPrimitiveVisibilityHintItem.ts';
import { isVisibilityHintRoleVisible } from '../visibility-hint/isVisibilityHintRoleVisible.ts';

export class KHRMeshPrimitiveVisibilityHint {
  public readonly items: readonly KHRMeshPrimitiveVisibilityHintItem[];

  public constructor(items: readonly KHRMeshPrimitiveVisibilityHintItem[]) {
    this.items = items;
  }

  /**
   * Applies the visibility hints while the render callback runs synchronously.
   * Restores the previous visibility even if the callback throws.
   */
  public withView<T>(view: string | ReadonlySet<string>, render: () => T): T {
    // save the current visibility state of all nodes
    const tempState = new Map<Object3D, boolean>();
    for (const item of this.items) {
      tempState.set(item.object, item.object.visible);
    }

    try {
      // apply the visibility to each node and render them
      for (const item of this.items) {
        item.object.visible = item.object.visible && isVisibilityHintRoleVisible(item.roles, view);
      }
      return render();
    } finally {
      // restore the original visibility state
      for (const [object, visible] of tempState) {
        object.visible = visible;
      }
    }
  }
}
