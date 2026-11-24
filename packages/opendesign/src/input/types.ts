import { ExtractPropTypes, PropType } from 'vue';
import { inInputProps } from '../_components/in-input/types';
import { inBoxProps } from '../_components/in-box/types';
import type { AttrPropsT } from '../../../_utils/types';

const { size, round, color, variant } = inBoxProps;
export const inputProps = {
  ...inInputProps,
  /**
   * @zh-CN 大小
   * @en-US Size
   */
  size,
  /**
   * @zh-CN 圆角值
   * @en-US Round
   */
  round,
  /**
   * @zh-CN 输入框颜色
   * @en-US Color
   * @default 'normal'
   */
  color,
  /**
   * @zh-CN 输入框类型
   * @en-US variant
   * @default 'outline'
   */
  variant,
  /**
   * @zh-CN 输入框的值 v-model
   * @en-US The value of the input box
   */
  modelValue: {
    type: [String, Number],
  },
  /**
   * @zh-CN 输入框的默认值,非受控
   * @en-US The default value of the input box.Uncontrolled.
   */
  defaultValue: {
    type: [String, Number],
  },
  /**
   * @zh-CN 收拢透传给内部原生 input 的 DOM 属性，整个对象转发给 InInput 的 inputProps
   * （如 { role: 'combobox', 'aria-label': '搜索' }）。
   * 所有权矩阵：
   * - 组件提供默认值的 key（用户 key 优先，没传时组件填默认）：aria-invalid 未传时联动 color="danger" 镜像
   *   校验失败状态；aria-describedby 未传时拼接表单项校验消息 id（用户 key 在前）；
   * - 组件接管的 key（同名 key 不生效，模板上显式绑定在 v-bind 展开之后，用户改值走一等 prop）：
   *   id（走 inputId）、value、type、placeholder、readonly、disabled、aria-disabled；
   * - 其余 key 是组件不认识的属性，原样透传到内部 input。
   * @en-US DOM attributes forwarded to the native input via InInput's inputProps.
   * @since NEXT
   */
  inputProps: {
    type: Object as PropType<AttrPropsT>,
  },
};

export type InputPropsT = ExtractPropTypes<typeof inputProps>;
