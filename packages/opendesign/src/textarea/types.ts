import { ExtractPropTypes, PropType } from 'vue';
import type { SizeT, RoundT, VariantT, Color2T } from '../_utils/types';
import { inTextareaProps } from '../_components/in-textarea/types';
import type { AttrPropsT } from '../../../_utils/types';

export const textareaProps = {
  ...inTextareaProps,
  /**
   * @zh-CN 尺寸
   * @en-US Size
   */
  size: {
    type: String as PropType<SizeT>,
  },
  /**
   * @zh-CN 圆角。值为 `pill` 时取同尺寸单行 pill 圆角（胶囊常数，不随内容高度变化，1.2.7-sp3 起多行控件按此语义）；也可以是 CSS `border-radius` 可接受的任意值
   * @en-US Round. When set to `pill`, uses the pill radius of the single-line input of the same size (a capsule constant, not affected by content height; multiline controls follow this semantics since 1.2.7-sp3); any valid CSS `border-radius` value is also accepted
   */
  round: {
    type: String as PropType<RoundT>,
  },
  /**
   * @zh-CN 颜色类型
   * @en-US Color type
   */
  color: {
    type: String as PropType<Color2T>,
    default: 'normal',
  },
  /**
   * @zh-CN 形状变体
   * @en-US Shape variant
   */
  variant: {
    type: String as PropType<VariantT>,
    default: 'outline',
  },
  /**
   * @zh-CN 收拢透传给内部原生 textarea 的 DOM 属性，整个对象转发给 InTextarea 的 textareaProps
   * （如 { role: 'textbox', 'aria-label': '备注' }）。
   * 所有权矩阵：
   * - 组件提供默认值的 key（用户 key 优先，没传时组件填默认）：aria-invalid 未传时联动 color="danger" 镜像
   *   校验失败状态；aria-describedby 未传时拼接表单项校验消息 id（用户 key 在前）；
   * - 组件接管的 key（同名 key 不生效，模板上显式绑定在 v-bind 展开之后，用户改值走一等 prop）：
   *   id（走 textareaId）、value、placeholder、readonly、disabled、rows、cols、aria-disabled；
   * - 其余 key 是组件不认识的属性，原样透传到内部 textarea。
   * @en-US DOM attributes forwarded to the native textarea via InTextarea's textareaProps.
   * @since NEXT
   */
  textareaProps: {
    type: Object as PropType<AttrPropsT>,
  },
};

export type TextareaPropsT = ExtractPropTypes<typeof textareaProps>;
