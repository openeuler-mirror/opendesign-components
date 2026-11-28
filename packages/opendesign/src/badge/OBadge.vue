<script setup lang="ts">
import { computed } from 'vue';
import type { AttrPropsT } from '../_utils/types';
import { badgeProps } from './types';

import { isNumber } from '../_utils/is';
import { useI18n } from '../locale';

const props = defineProps(badgeProps);
const { t } = useI18n();

/**
 * @description 数值计数且非 dot 模式时徽标有可见文本，挂 role=status 作为 live region
 * （role=status 隐含 aria-live=polite，显式声明便于阅读）；dot 无文本，不作为播报源
 */
const hasCountText = computed(() => isNumber(props.value) && !props.dot);

/**
 * @description 徽标内容元素（sup）的原生属性袋：aria-label 从展开中剔除只走下方兜底 computed
 * （有组件默认值的 key 不与裸展开并存）；其余属性组件不认识，原样透传给 sup
 */
const supAttrs = computed(() => {
  const { 'aria-label': _drop, ...rest } = props.contentProps ?? ({} as AttrPropsT);
  return rest;
});

/**
 * @description 无障碍标签：袋内 aria-label key 优先（空串按未传取默认兜底，维持 ||），dot 模式缺省回退 i18n 词条
 */
const badgeAriaLabel = computed(() => (props.contentProps?.['aria-label'] as string | undefined) || (props.dot ? t('badge.new') : undefined));

const content = computed(() => {
  if (props.dot) {
    return '';
  }
  if (isNumber(props.value) && isNumber(props.max)) {
    return props.value < props.max ? `${props.value}` : `${props.max}+`;
  }
  return props.value;
});

const style = computed(() => {
  const [x, y] = props.offset;
  const right = isNumber(x) ? `${x * -1}px` : `calc(${x} * -1)`;
  const top = isNumber(y) ? `${y}px` : `${y}`;
  return {
    right,
    top,
  };
});
</script>

<template>
  <div class="o-badge" :class="[`o-badge-${props.color}`, { 'o-badge-dot': props.dot, 'o-badge-only': !$slots.default }]">
    <slot></slot>
    <sup
      class="o-badge-content"
      :style="style"
      v-bind="supAttrs"
      :role="hasCountText ? 'status' : undefined"
      :aria-live="hasCountText ? 'polite' : undefined"
      :aria-label="badgeAriaLabel"
    >
      <slot name="content">
        <div class="o-badge-label">{{ content }}</div>
      </slot>
    </sup>
  </div>
</template>
