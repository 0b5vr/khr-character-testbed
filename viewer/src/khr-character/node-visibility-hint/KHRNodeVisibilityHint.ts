import type { Object3D } from 'three';
import { isVisibilityHintRoleVisible } from '../visibility-hint/isVisibilityHintRoleVisible.ts';
import type { KHRNodeVisibilityHintItem } from './KHRNodeVisibilityHintItem.ts';

export class KHRNodeVisibilityHint {
  public readonly items: readonly KHRNodeVisibilityHintItem[];

  public constructor(items: readonly KHRNodeVisibilityHintItem[]) {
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
      tempState.set(item.node, item.node.visible);
    }

    try {
      // apply the visibility to each node and render
      for (const item of this.items) {
        item.node.visible = item.node.visible && isVisibilityHintRoleVisible(item.roles, view);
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
