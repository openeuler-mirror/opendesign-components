import { ExtractPropTypes, PropType } from 'vue';
import type { AttrPropsT } from '../../../_utils/types';

export const checkboxProps = {
  /**
   * @zh-CN 复选框value，会作为 modelValue 的值
   * @en-US Checkbox value, which will be the value of modelValue
   */
  value: {
    type: [String, Number],
    required: true as const,
  },
  /**
   * @zh-CN 复选框双向绑定值
   * @en-US Checkbox two-way binding value
   */
  modelValue: {
    type: Array as PropType<Array<string | number>>,
  },
  /**
   * @zh-CN 非受控状态时，默认是否选中
   * @en-US Default checked when uncontrolled
   */
  defaultChecked: {
    type: Boolean,
    default: false,
  },
  /**
   * @zh-CN 是否禁用
   * @en-US Whether to disable
   */
  disabled: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /**
   * @zh-CN 是否半选
   * @en-US Whether to select half
   */
  indeterminate: {
    type: Boolean,
    default: false,
  },
  /**
   * @zh-CN 输入框的 id
   * @en-US The id of the input box
   */
  inputId: {
    type: String,
  },
  /**
   * @zh-CN 透传给内部原生 input 的属性对象（键名用原生属性名 kebab-case）。
   * 所有权：id 走双通道（inputId prop 优先，未传时取袋内 id key，两者皆无时组件自动生成）；
   * disabled/checked/value 由组件接管，袋内同名 key 不生效；
   * aria-* 等其余属性组件不认识，直接透传给 input。
   * 根元素是 `<label :for>` 时插槽文本已提供可访问名称，仅需覆盖名称或补表单校验关联时传入
   * @en-US Attributes object forwarded to the native input (keyed by native attribute names, kebab-case).
   * Ownership: id uses a dual channel (inputId prop first, then the bag's id key, auto-generated when both absent);
   * disabled/checked/value are component-owned keys and do not take effect from the bag;
   * other keys like aria-* are passed through to the input as-is.
   * The root `<label :for>` already provides an accessible name from the slot text;
   * pass it only to override the name or attach form-validation associations
   * @since NEXT
   */
  inputProps: {
    type: Object as PropType<AttrPropsT>,
  },
};

export type CheckboxPropsT = ExtractPropTypes<typeof checkboxProps>;
