import { ExtractPropTypes, PropType } from 'vue';
import { DirectionT } from '../_utils/types';
import type { AttrPropsT } from '../../../_utils/types';

export const radioGroupProps = {
  /**
   * @zh-CN 单选框组双向绑定值
   * @en-US Two-way binding values for radio box groups.
   */
  modelValue: {
    type: [String, Number, Boolean],
  },
  /**
   * @zh-CN 非受控状态时，单选框组默认值
   * @en-US The default value of the radio box group in an uncontrolled state.
   * @default ''
   */
  defaultValue: {
    type: [String, Number, Boolean],
    default: '',
  },
  /**
   * @zh-CN 单选框组是否禁用
   * @en-US Whether the radio box group is disabled.
   */
  disabled: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /**
   * @zh-CN 单选框组方向
   * @en-US Direction of the radio box group.
   * @default 'h'
   */
  direction: {
    type: String as PropType<DirectionT>,
    default: 'h',
  },
  /**
   * @zh-CN 透传给组内单选框内部 input 的原生属性（经 provide 下发到每个 ORadio）。
   * name 为组关联名（启用原生方向键导航），未传组件用 useId() 兜底；
   * id/disabled/checked 等组件接管 key 不生效；aria-* 等开放
   * @en-US Native attributes forwarded to the internal input of each radio in the group
   * (delivered to every ORadio via provide). name is the group association name
   * (enables native arrow-key navigation); falls back to useId() when not provided.
   * Component-owned keys like id/disabled/checked do not take effect;
   * aria-* and other keys are passed through
   * @since NEXT
   */
  inputProps: {
    type: Object as PropType<AttrPropsT>,
  },
};

export type RadioGroupPropsT = ExtractPropTypes<typeof radioGroupProps>;
