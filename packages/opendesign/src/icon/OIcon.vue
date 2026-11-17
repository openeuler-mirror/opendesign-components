<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { IconLoading } from '../_utils/icons';
import { iconProps } from './types';
const props = defineProps(iconProps);

const attrs = useAttrs();

// 按钮模式可访问名称：用户透传 aria-label 转发（无兜底值，未传即无属性）；非按钮纯展示
// 模式不输出，用户显式透传同名属性落根属 Vue 透传固有覆盖（已知边界接受）
const iconAriaLabel = computed(() => (props.button ? (attrs['aria-label'] as string | undefined) : undefined));
</script>
<template>
  <div
    class="o-icon"
    :class="[
      {
        'o-icon-btn': props.button,
        'o-icon-btn-disabled': props.disabled,
      },
    ]"
    :role="props.button ? 'button' : undefined"
    :aria-label="iconAriaLabel"
    :aria-disabled="props.button && props.disabled ? 'true' : undefined"
    :tabindex="props.button ? 0 : ''"
  >
    <slot>
      <IconLoading v-if="props.loading" class="o-rotating" />
      <component :is="props.icon" v-else />
    </slot>
  </div>
</template>
