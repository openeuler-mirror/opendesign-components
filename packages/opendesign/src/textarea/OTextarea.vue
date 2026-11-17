<script setup lang="ts">
import { ref, h, computed } from 'vue';
import { textareaProps } from './types';

import { InBox } from '../_components/in-box';
import { InTextarea } from '../_components/in-textarea';
import { formateToString, pick } from '../_utils/helper';
import { useFormField } from '../_composables/use-form-field';

const props = defineProps(textareaProps);

const emits = defineEmits<{
  /**
   * @zh-CN 文本域值变化时触发
   * @en-US Triggered when the textarea value changes
   */
  (e: 'update:modelValue', value: string): void;
  /**
   * @zh-CN 文本域值改变后触发
   * @en-US Triggered when the textarea value changes
   */
  (e: 'change', value: string): void;
  /**
   * @zh-CN 文本域输入时触发
   * @en-US Triggered when inputting in the textarea
   */
  (e: 'input', evt: Event): void;
  /**
   * @zh-CN 文本域失焦时触发
   * @en-US Triggered when the textarea loses focus
   */
  (e: 'blur', evt: FocusEvent): void;
  /**
   * @zh-CN 文本域聚焦时触发
   * @en-US Triggered when the textarea gets focus
   */
  (e: 'focus', evt: FocusEvent): void;
  /**
   * @zh-CN 清空文本域内容时触发
   * @en-US Triggered when the textarea content is cleared
   */
  (e: 'clear', evt?: Event): void;
}>();

defineSlots<{
  prepend(): any;
  append(): any;
  suffix(): any;
}>();

const {
  effectiveColor: color,
  effectiveDisabled,
  effectiveSize,
  effectiveRound,
  effectiveClearable,
  describedById,
  inputId: textareaId,
  isFocus,
  triggerFocus,
  triggerBlur,
  onChange: onFormItemChange,
  onInput: onFormItemInput,
} = useFormField(props, emits);

const inTextareaRef = ref<InstanceType<typeof InTextarea>>();

/**
 * 合并后的 textarea 属性袋：用户 key 优先，组件只兑用户没给的。
 * aria-invalid 未传时联动 color="danger" 镜像校验失败状态；
 * aria-describedby 未传时拼接表单项校验消息 id（用户 key 在前，符合 aria 多 id 空格分隔语义）。
 * 合并只在 OTextarea 这一层做，InTextarea 层零合并（每层只裁决自己拥有的 key）。
 */
const mergedTextareaProps = computed(() => {
  const bag = props.textareaProps ?? {};
  return {
    ...bag,
    'aria-invalid': bag['aria-invalid'] ?? (color.value === 'danger' || undefined),
    'aria-describedby': [bag['aria-describedby'], describedById.value].filter(Boolean).join(' ') || undefined,
  };
});

const onInput = (e: Event) => {
  emits('input', e);
  onFormItemInput();
};

const onFocus = (e: FocusEvent) => {
  if (isFocus.value) {
    return;
  }

  isFocus.value = true;
  emits('focus', e);
  triggerFocus(e);
};

const onBlur = (e: FocusEvent) => {
  isFocus.value = false;
  emits('blur', e);
  triggerBlur();
};

const onClear = (e?: Event) => {
  emits('clear', e);
};

const onUpdatedModelValue = (value: string) => {
  emits('update:modelValue', value);
};

const onChange = (value: string) => {
  emits('change', value);
  onFormItemChange();
};

defineExpose({
  /**
   * @zh-CN 聚焦文本域
   * @en-US Focus the textarea
   */
  focus: () => inTextareaRef.value?.focus(),
  /**
   * @zh-CN 取消文本域聚焦
   * @en-US Blur the textarea
   */
  blur: () => inTextareaRef.value?.blur(),
  /**
   * @zh-CN 清空文本域内容
   * @en-US Clear the textarea value
   */
  clear: () => inTextareaRef.value?.clear(),
  /**
   * @zh-CN 获取原生 textarea 元素
   * @en-US Get the native textarea element
   */
  inputEl: () => inTextareaRef.value?.inputEl as HTMLTextAreaElement | undefined,
});
</script>
<template>
  <component
    :is="
      h(
        InBox,
        {
          class: 'o-textarea',
          size: effectiveSize,
          variant: props.variant,
          color: color,
          disabled: effectiveDisabled,
          readonly: props.readonly,
          round: effectiveRound,
          // 多行控件：pill 圆角改用同 size 单行 pill 圆角常数，避免半高 clamp 巨大圆弧
          multiline: true,
          focused: isFocus,
        },
        {
          default: () =>
            h(
              InTextarea,
              {
                ref: 'inTextareaRef',
                class: 'o-textarea-textarea',
                modelValue: formateToString(props.modelValue),
                defaultValue: formateToString(props.defaultValue),
                textareaId: textareaId,
                ...pick(props, [
                  'scrollbar',
                  'placeholder',
                  'readonly',
                  'format',
                  'validate',
                  'valueOnInvalidChange',
                  'autoSize',
                  'resize',
                  'rows',
                  'cols',
                  'getLength',
                  'maxLength',
                  'inputOnOutlimit',
                  'showLength',
                ]),
                textareaProps: mergedTextareaProps,
                disabled: effectiveDisabled,
                clearable: effectiveClearable,
                onChange: onChange,
                onInput: onInput,
                onFocus: onFocus,
                onBlur: onBlur,
                onClear: onClear,
                'onUpdate:modelValue': onUpdatedModelValue,
              },
              pick($slots, ['prefix', 'suffix']),
            ),
        },
      )
    "
  />
</template>
