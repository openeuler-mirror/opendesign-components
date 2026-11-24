import type { ExtractPropTypes, PropType } from 'vue';
import type { AttrPropsT } from '../../../_utils/types';

export const BadgeColorTypes = ['primary', 'success', 'warning', 'danger'] as const;
export type BadgeColorT = (typeof BadgeColorTypes)[number];

export const badgeProps = {
  /**
   * @zh-CN 徽标内容
   * @en-US Content of the badge
   */
  value: {
    type: [String, Number],
    default: '',
  },
  /**
   * @zh-CN 最大值，超过最大值显示${max}+(仅当 value 类型为 number 时生效)
   * @en-US Max value, display ${max}+ if exceeded (only effective when value type is number)
   * @default 99
   */
  max: {
    type: Number,
    default: 99,
  },
  /**
   * @zh-CN 徽标颜色
   * @en-US Color of the badge
   * @default 'primary'
   */
  color: {
    type: String as PropType<BadgeColorT>,
    default: 'primary',
  },
  /**
   * @zh-CN 是否显示为小红点
   * @en-US Whether to display as a small red dot
   * @default false
   */
  dot: {
    type: Boolean,
    default: false,
  },
  /**
   * @zh-CN 徽标位置偏移量
   * @en-US Badge position offset
   */
  offset: {
    type: Array as PropType<Array<number | string>>,
    default: () => [],
  },
  /**
   * @zh-CN 透传给内部徽标内容元素（sup.o-badge-content，计数/文案所在）的 DOM 属性。
   * 已知 key：aria-label 组件提供默认值（用户 key 优先，dot 模式未传时兜 'new'，空串按
   * 未传维持 ||）；role / aria-live 为组件接管的 key，对象内同名 key 不生效（组件跟随
   * 计数状态输出）；其余属性组件不认识，原样透传给 sup
   * @en-US DOM attributes forwarded to the inner badge content element (sup.o-badge-content,
   * where the count/text lives). Known keys: aria-label has a component default (user key wins;
   * falls back to 'new' in dot mode when absent, empty string treated as absent); role /
   * aria-live are component-owned keys and same-name keys in the object have no effect (driven
   * by the count state); all other attributes are passed through to sup as-is
   * @since NEXT
   */
  contentProps: {
    type: Object as PropType<AttrPropsT>,
  },
};

export type BadgePropsT = ExtractPropTypes<typeof badgeProps>;
