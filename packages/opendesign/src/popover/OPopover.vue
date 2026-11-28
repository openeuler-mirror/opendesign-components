<script lang="ts">
export default {
  inheritAttrs: false,
};
</script>
<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { OPopup } from '../popup';
import { popoverProps } from './types';
import { mergeClass } from '../_utils/vue-utils';

const props = defineProps(popoverProps);

const attrs = useAttrs();

// 弹层根 ARIA 角色：tooltip 为组件默认值，用户显式传 role（如承担 popconfirm
// 语义时改为 dialog）优先；与「组件提供默认值的 key 用户优先」三分类一致

// 弹层根 ARIA 角色：tooltip 为组件默认值，用户显式传 role（如承担 popconfirm
// 语义时改为 dialog）优先；与「组件提供默认值的 key 用户优先」三分类一致
const popoverRole = computed(() => (attrs['role'] as string | undefined) || 'tooltip');

const emits = defineEmits<{
  /**
   * @zh-CN 弹出层可见性变化时触发
   * @en-US Triggered when the popover visibility changes
   */
  (e: 'update:visible', val: boolean): void;
}>();
const updateVisible = (val: boolean) => {
  emits('update:visible', val);
};
</script>
<template>
  <slot v-if="props.disabled" name="target"></slot>
  <OPopup
    v-else
    v-bind="$attrs"
    class="o-popover"
    :role="popoverRole"
    :offset="props.offset"
    :edge-offset="props.edgeOffset"
    :visible="props.visible"
    :position="props.position"
    :trigger="props.trigger"
    :target="props.target"
    :wrapper="props.wrapper"
    :wrap-class="mergeClass('o-popover-wrap', props.wrapClass)"
    :anchor="props.anchor"
    :anchor-class="props.anchor ? mergeClass('o-popover-anchor', props.anchorClass) : ''"
    :unmount-on-hide="props.unmountOnHide"
    :auto-hide="props.autoHide"
    :disabled="props.disabled"
    :transition="props.transition"
    :adjust-width="props.adjustWidth"
    :adaptive="props.adaptive"
    :adjust-min-width="props.adjustMinWidth"
    :hide-when-target-invisible="props.hideWhenTargetInvisible"
    :hover-delay="props.hoverDelay"
    :before-hide="props.beforeHide"
    :before-show="props.beforeShow"
    @update:visible="updateVisible"
  >
    <div>
      <slot></slot>
    </div>
    <template #target>
      <slot name="target"></slot>
    </template>
  </OPopup>
</template>
