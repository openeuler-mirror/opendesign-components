<script lang="ts" setup>
import { computed, inject, nextTick, provide, ref, watch, onMounted, toValue } from 'vue';
import { radioInjectKey } from './provide';
import { radioProps } from './types';
import { radioGroupInjectKey } from '../radio-group/provide';
import { formItemInjectKey } from '../form/provide';
import { isUndefined } from '../_utils/is';
import { uniqueId } from '../_utils/helper';

const props = defineProps(radioProps);

const emits = defineEmits<{
  /**
   * @zh-CN 选中值变化时触发
   * @en-US Triggered when the selected value changes
   */
  (e: 'update:modelValue', val: string | number | boolean): void;
  /**
   * @zh-CN 选中状态变化时触发
   * @en-US Triggered when the selected state changes
   */
  (e: 'change', val: string | number | boolean, ev: Event): void;
}>();

const radioGroupInjection = inject(radioGroupInjectKey, null);
const formItem = inject(formItemInjectKey, null);

const inputId = ref(props.inputId);
onMounted(() => {
  if (!inputId.value) {
    inputId.value = uniqueId();
  }
});

// 是否选中
const _checked = ref(props.defaultChecked);

const isChecked = computed(() => {
  if (radioGroupInjection) {
    return radioGroupInjection.realValue.value === props.value;
  }

  if (!isUndefined(props.modelValue)) {
    return props.modelValue === props.value;
  }

  return _checked.value;
});

watch(
  isChecked,
  (val) => {
    _checked.value = val;
  },
  { immediate: true },
);

defineExpose({
  /**
   * @zh-CN 是否已选中
   * @en-US Whether the radio is checked
   */
  checked: isChecked,
});

// 是否disabled
const isDisabled = computed(() => {
  const propDisabled = props.disabled ?? toValue(formItem?.disabled) ?? false;
  return radioGroupInjection?.disabled.value || propDisabled;
});

/**
 * 组下发的 input 属性袋：独立使用（无注入）时兜底空对象。
 * 袋内 name 已由组侧经 name 注入专门处理（:name 显式绑定在袋后接管）；
 * id/value/disabled/checked 等组件接管 key 同样由显式绑定兜底接管，袋内同名 key 不生效。
 */
const injectedInputProps = computed(() => radioGroupInjection?.inputProps?.value ?? {});

const onClick = (ev: Event) => {
  ev.stopPropagation();
};

const onChange = (ev: Event) => {
  if (isDisabled.value) {
    return;
  }

  _checked.value = true;

  const val = props.value ?? true;
  emits('update:modelValue', val);
  radioGroupInjection?.updateModelValue(val);
  nextTick(() => {
    emits('change', val, ev);
    if (radioGroupInjection) {
      radioGroupInjection.onChange(val, ev);
    } else {
      formItem?.fieldHandlers.onChange?.();
    }
  });
};

provide(radioInjectKey, {
  checked: isChecked,
  disabled: isDisabled,
});
</script>

<template>
  <label
    class="o-radio"
    :class="{
      'o-radio-checked': isChecked,
      'o-radio-disabled': isDisabled,
    }"
    :for="inputId"
  >
    <div class="o-radio-wrap">
      <!-- v-bind 展开恒在前：组件接管的 key（id/name/value/disabled/checked）显式绑定在展开之后，
           袋内同名 key 不生效 -->
      <input
        v-bind="injectedInputProps"
        :id="inputId"
        type="radio"
        :name="radioGroupInjection?.name.value || inputId"
        :value="props.value"
        :disabled="isDisabled"
        :checked="isChecked"
        @click="onClick"
        @change="onChange"
      />
      <slot name="radio" :checked="isChecked" :disabled="isDisabled">
        <div class="o-radio-input-wrap">
          <span class="o-radio-input"></span>
        </div>
        <span class="o-radio-label">
          <slot></slot>
        </span>
      </slot>
    </div>
  </label>
</template>
