<script setup lang="ts">
import { computed, provide, toRef, useAttrs } from 'vue';
import { breadcrumbProps } from './types';
import { breadcrumbInjectKey } from './provide';
import { useI18n } from '../locale';

const props = defineProps(breadcrumbProps);

const attrs = useAttrs();
const { t } = useI18n();

// 面包屑导航可访问名称：不声明 ariaLabel prop，用户透传 aria-label 优先，未传回退 i18n 默认词条
const ariaLabel = computed(() => (attrs['aria-label'] as string | undefined) ?? t('breadcrumb.nav'));

provide(breadcrumbInjectKey, {
  separator: toRef(props, 'separator'),
});
</script>

<template>
  <div role="navigation" :aria-label="ariaLabel" class="o-breadcrumb">
    <slot></slot>
  </div>
</template>
