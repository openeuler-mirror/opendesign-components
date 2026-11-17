<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useAttrs } from 'vue';
import { isFunction, isUndefined } from '../_utils/is';
import { toastProps, Duration } from './types';

const props = defineProps(toastProps);

const attrs = useAttrs();

// 无障碍角色：不声明 role prop，用户透传 role 优先（透传与联动输出同源恒等），
// 未传时组件兜底 `status`——轻提示 DOM 上恒有 role（polite 级播报）；
// 取值说明：status（常规被动反馈）/ alert（需立即播报的错误/警告类）
const role = computed(() => (attrs['role'] as string | undefined) ?? 'status');
// aria-live 随 role 联动：alert → assertive（立即播报），status 及其他角色 → polite
const ariaLive = computed(() => (role.value === 'alert' ? 'assertive' : 'polite'));

const innerIsVisible = ref(props.visible ?? props.defaultVisible);
const isVisible = computed(() => props.visible ?? innerIsVisible.value);

const emits = defineEmits<{
  /**
   * @zh-CN 持续时间结束时触发
   * @en-US Triggered when the duration ends
   */
  (e: 'duration-end'): void;
  /**
   * @zh-CN 关闭时触发
   * @en-US Triggered when closed
   */
  (e: 'close', ev?: MouseEvent): void;
  /**
   * @zh-CN 可见状态更新
   * @en-US Visible state update
   */
  (e: 'update:visible', val: boolean): void;
}>();

let timer = 0;

const clearTimer = () => {
  if (timer) {
    window.clearTimeout(timer);
    timer = 0;
  }
};

const startTimer = () => {
  if (isUndefined(props.duration) || props.duration <= 0) {
    return;
  }

  timer = window.setTimeout(() => {
    emits('duration-end');
    innerIsVisible.value = false;
    emits('update:visible', innerIsVisible.value);
    clearTimer();
  }, props.duration);
};

const onClose = async (ev: MouseEvent) => {
  ev?.stopPropagation();
  if (isFunction(props.beforeClose)) {
    const rlt = await props.beforeClose();
    if (rlt) {
      innerIsVisible.value = false;
      emits('update:visible', innerIsVisible.value);
      emits('close', ev);
      return;
    }
  }

  innerIsVisible.value = false;
  emits('update:visible', innerIsVisible.value);
  emits('close', ev);
};

onMounted(() => {
  startTimer();
});

onUnmounted(() => {
  clearTimer();
});

defineExpose({
  /**
   * 关闭即时反馈
   */
  close: onClose,
});
</script>

<template>
  <!-- aria-live 随 role 联动：alert → assertive（立即播报），status 及其他角色 → polite -->
  <div v-if="isVisible" class="o-toast" :role="role" :aria-live="ariaLive" aria-atomic="true">
    <slot>{{ message }}</slot>
  </div>
</template>
