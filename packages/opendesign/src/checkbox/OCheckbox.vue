<script lang="ts" setup>
import { computed, inject, nextTick, provide, ref, watch, onMounted, toValue } from 'vue';
import { checkboxInjectKey } from './provide';
import { checkboxGroupInjectKey } from '../checkbox-group/provide';
import { formItemInjectKey } from '../form/provide';
import { checkboxProps } from './types';
import { IconChecked } from '../_utils/icons';
import { isArray, isUndefined } from '../_utils/is';
import { uniqueId } from '../_utils/helper';

const props = defineProps(checkboxProps);

const emits = defineEmits<{
  /**
   * @zh-CN 选中值变化时触发
   * @en-US Triggered when the checked value changes
   */
  (e: 'update:modelValue', val: Array<string | number>): void;
  /**
   * @zh-CN 选中状态变化时触发
   * @en-US Triggered when the checked state changes
   */
  (e: 'change', val: Array<string | number>, ev: Event): void;
}>();

const inputId = ref(props.inputId);

/**
 * input id 双通道：inputId 一等 prop 优先，未传时取 inputProps 袋内 id key，
 * 两者皆无时回退 onMounted 生成的 uniqueId（基线链路）。
 * label[for] 只绑 inputId 通道（与 PR ① InInput 形态一致）。
 */
const effectiveInputId = computed(() => props.inputId || (props.inputProps?.id as string | undefined) || inputId.value);
/** input 元素引用，用于设置 indeterminate DOM 属性 */
const inputRef = ref<HTMLInputElement>();
onMounted(() => {
  if (!inputId.value) {
    inputId.value = uniqueId();
  }
  // 同步初始 indeterminate 状态到 DOM
  if (inputRef.value) {
    inputRef.value.indeterminate = props.indeterminate;
  }
});

/**
 * @description 监听 indeterminate prop 变化，同步到 input DOM 属性
 * 使无障碍树能报告 mixed 态，AI 代理可感知三态
 */
watch(
  () => props.indeterminate,
  (val) => {
    if (inputRef.value) {
      inputRef.value.indeterminate = val;
    }
  },
);
const checkboxGroupInjection = inject(checkboxGroupInjectKey, null);
const formItem = inject(formItemInjectKey, null);

// 是否选中
const _checked = ref(props.defaultChecked);
const isChecked = computed(() => {
  if (isUndefined(props.value)) {
    return false;
  }
  if (checkboxGroupInjection) {
    return checkboxGroupInjection.realValue.value.includes(props.value);
  }

  if (isArray(props.modelValue)) {
    return props.modelValue.includes(props.value);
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

// 是否禁用
const isDisabled = computed(() => {
  const propDisabled = props.disabled ?? toValue(formItem?.disabled) ?? false;
  return (
    checkboxGroupInjection?.disabled.value ||
    propDisabled ||
    (isChecked.value && (checkboxGroupInjection?.isMinimum.value ?? false)) ||
    (!isChecked.value && (checkboxGroupInjection?.isMaximum.value ?? false))
  );
});

const onClick = (ev: Event) => {
  ev.stopPropagation();
};

const onChange = (ev: Event) => {
  if (isUndefined(props.value)) {
    return;
  }

  const { checked } = ev.target as HTMLInputElement;

  const set = checkboxGroupInjection
    ? new Set([...checkboxGroupInjection.realValue.value])
    : isArray(props.modelValue)
      ? new Set([...props.modelValue])
      : new Set([]);
  if (checked) {
    set.add(props.value);
  } else {
    set.delete(props.value);
  }

  _checked.value = checked;
  const val = Array.from(set);
  emits('update:modelValue', val);
  checkboxGroupInjection?.updateModelValue(val);
  nextTick(() => {
    emits('change', val, ev);
    if (checkboxGroupInjection) {
      checkboxGroupInjection.onChange(val, ev);
    } else {
      formItem?.fieldHandlers.onChange?.();
    }
  });
};

defineExpose({
  /**
   * @zh-CN 是否已选中
   * @en-US Whether the checkbox is checked
   */
  checked: isChecked,
});

provide(checkboxInjectKey, {
  checked: isChecked,
  disabled: isDisabled,
});
</script>

<template>
  <label
    class="o-checkbox"
    :class="{
      'o-checkbox-checked': isChecked,
      'o-checkbox-disabled': isDisabled,
      'o-checkbox-indeterminate': props.indeterminate,
    }"
    :for="effectiveInputId"
  >
    <div class="o-checkbox-wrap">
      <!-- v-bind 展开恒在前：组件接管的 key（id/value/disabled/checked）显式绑定在展开之后，
           袋内同名 key 不生效；id 走 effectiveInputId 双通道 -->
      <input
        v-bind="props.inputProps"
        :id="effectiveInputId"
        ref="inputRef"
        type="checkbox"
        :value="props.value"
        :disabled="isDisabled"
        :checked="isChecked"
        @click="onClick"
        @change="onChange"
      />
      <slot name="checkbox" :checked="isChecked" :disabled="isDisabled">
        <div class="o-checkbox-input-wrap">
          <span class="o-checkbox-input">
            <Transition name="o-fade-in">
              <span v-if="props.indeterminate" class="o-checkbox-input-icon-indeterminate"></span>
              <IconChecked v-else-if="isChecked" />
            </Transition>
          </span>
        </div>
        <span class="o-checkbox-label">
          <slot></slot>
        </span>
      </slot>
    </div>
  </label>
</template>
