import { ExtractPropTypes, PropType } from 'vue';

import { PopupPositionT, PopupTriggerT } from '../popup';
import { inputProps } from '../input';
import { selectProps } from '../select';
import type { AttrPropsT } from '../../../_utils/types';

/**
 * @zh-CN 禁用小时的判断函数，返回被禁用的小时数组
 * @en-US Function to determine disabled hours, returns array of disabled hour numbers
 */
export type DisabledHoursFn = () => number[];
/**
 * @zh-CN 禁用分钟的判断函数，接收当前小时，返回被禁用的分钟数组
 * @en-US Function to determine disabled minutes, receives current hour and returns array of disabled minute numbers
 */
export type DisabledMinutesFn = (hour: number) => number[];
/**
 * @zh-CN 禁用秒的判断函数，接收当前小时和分钟，返回被禁用的秒数组
 * @en-US Function to determine disabled seconds, receives current hour and minute and returns array of disabled second numbers
 */
export type DisabledSecondsFn = (hour: number, minute: number) => number[];

const { placeholder, inputId, disabled, readonly, size, round, color, variant } = inputProps;
const { noResponsive, optionTitle } = selectProps;
export const timePickerProps = {
  placeholder,
  inputId,
  disabled,
  readonly,
  size,
  round,
  color,
  variant,
  noResponsive,
  optionTitle,
  /**
   * @zh-CN 收拢透传给内部输入框的 DOM 属性（aria-*、name、maxlength 等），
   * 如 { 'aria-label': '开始时间', 'aria-describedby': 'time-error' }。
   * 所有权矩阵：
   * - 组件提供默认值的 key（用户 key 优先，没传时组件填默认）：
   *   aria-label 未传时回退 placeholder，再未传回退 i18n 默认词条
   *   （区间选择器开始/结束输入框各自回退各自占位）；
   * - 组件接管的 key（同名 key 不生效，模板上显式绑定在 v-bind 展开之后）：
   *   role（combobox）、aria-haspopup、aria-expanded（跟随展开状态）；
   *   id 走 inputId 一等 prop；
   * - 其余 key 是组件不认识的属性，原样透传给内部 input。
   * @en-US DOM attributes forwarded to the inner input (aria-*, name, maxlength, etc.),
   * e.g. { 'aria-label': 'start time', 'aria-describedby': 'time-error' }.
   * @since NEXT
   */
  inputProps: {
    type: Object as PropType<AttrPropsT>,
  },
  /**
   * @zh-CN 时间格式
   * @en-US Time format.
   * @default 'HH:mm:ss'
   */
  format: {
    type: String,
    default: 'HH:mm:ss',
  },
  /**
   * @zh-CN 选项触发方式
   * @en-US Option trigger method.
   * @default 'click'
   */
  trigger: {
    type: String as PropType<PopupTriggerT>,
    default: 'click',
  },
  /**
   * @zh-CN 支持快速清除
   * @en-US Support quick clearing.
   */
  clearable: {
    type: Boolean as PropType<boolean | undefined>,
    default: undefined,
  },
  /**
   * @zh-CN 弹出框位置
   * @en-US Popup position.
   * @default 'bl'
   */
  popupPosition: {
    type: String as PropType<PopupPositionT>,
    default: 'bl',
  },
  /**
   * @zh-CN 弹出框挂载容器
   * @en-US Popup wrapper.
   * @default 'body'
   */
  popupWrapper: {
    type: [String, Object] as PropType<string | HTMLElement | null>,
    default: 'body',
  },
  /**
   * @zh-CN 是否在结束选择时，卸载所有选项，v-model
   * @en-US Whether to uninstall all options when ending the selection.
   * @default true
   */
  unmountOnHide: {
    type: Boolean,
    default: true,
  },
  /**
   * @zh-CN 过渡名称
   * @en-US Transition name.
   */
  transition: {
    type: String,
  },
  /**
   * @zh-CN 步进：小时
   * @en-US Step for hours.
   * @default 1
   */
  hourStep: {
    type: Number,
    default: 1,
  },
  /**
   * @zh-CN 步进：分钟
   * @en-US Step for minutes.
   * @default 1
   */
  minuteStep: {
    type: Number,
    default: 1,
  },
  /**
   * @zh-CN 步进：秒
   * @en-US Step for seconds.
   * @default 1
   */
  secondStep: {
    type: Number,
    default: 1,
  },
  /**
   * @zh-CN 禁用的小时列表，返回被禁用的小时数组
   * @en-US Function to specify the hours that cannot be selected.
   */
  disabledHours: {
    type: Function as PropType<DisabledHoursFn>,
    default: undefined,
  },
  /**
   * @zh-CN 禁用的分钟列表，返回被禁用的分钟数组
   * @en-US Function to specify the minutes that cannot be selected.
   */
  disabledMinutes: {
    type: Function as PropType<DisabledMinutesFn>,
    default: undefined,
  },
  /**
   * @zh-CN 禁用的秒列表，返回被禁用的秒数组
   * @en-US Function to specify the seconds that cannot be selected.
   */
  disabledSeconds: {
    type: Function as PropType<DisabledSecondsFn>,
    default: undefined,
  },
  /**
   * @zh-CN 最小可选时间，可与 disabledHours/disabledMinutes/disabledSeconds 同时使用，约束效果取并集
   * @en-US Minimum selectable time. Can be used together with disabledHours/disabledMinutes/disabledSeconds; constraints are merged.
   */
  minTime: {
    type: String,
    default: undefined,
  },
  /**
   * @zh-CN 最大可选时间，可与 disabledHours/disabledMinutes/disabledSeconds 同时使用，约束效果取并集
   * @en-US Maximum selectable time. Can be used together with disabledHours/disabledMinutes/disabledSeconds; constraints are merged.
   */
  maxTime: {
    type: String,
    default: undefined,
  },
};
const {
  format,
  trigger,
  clearable,
  popupPosition,
  popupWrapper,
  unmountOnHide,
  transition,
  hourStep,
  minuteStep,
  secondStep,
  disabledHours,
  disabledMinutes,
  disabledSeconds,
  minTime,
  maxTime,
  inputProps: timeInputProps,
} = timePickerProps;

export type TimePickerPropsT = ExtractPropTypes<typeof timePickerProps>;

export const timeRangePickerProps = {
  inputId,
  disabled,
  readonly,
  size,
  round,
  color,
  variant,
  noResponsive,
  optionTitle,
  inputProps: timeInputProps,
  format,
  trigger,
  clearable,
  popupPosition,
  popupWrapper,
  unmountOnHide,
  transition,
  hourStep,
  minuteStep,
  secondStep,
  disabledHours,
  disabledMinutes,
  disabledSeconds,
  minTime,
  maxTime,
  /**
   * @zh-CN 提示文本-开始
   * @en-US Start prompt text.
   */
  placeholderStart: {
    type: String,
  },
  /**
   * @zh-CN 提示文本-结束
   * @en-US End prompt text.
   */
  placeholderEnd: {
    type: String,
  },
};

export type TimeRangePickerPropsT = ExtractPropTypes<typeof timeRangePickerProps>;

/**
 * @zh-CN 时间选择器列选项数据结构
 * @en-US Time picker column option data structure
 */
export interface DatePickerColumnOption {
  label: string;
  value: number;
}

/**
 * @zh-CN 时间选择器快捷选项 slot 的 props
 * @en-US Time picker shortcut slot props
 */
export type TimePickerShortcutSlotProps = {
  setValue: (value?: string) => void;
  emitChange: () => void;
};

/**
 * @zh-CN 时间范围选择器快捷选项 slot 的 props
 * @en-US Time range picker shortcut slot props
 */
export type TimePickerRangeShortcutSlotProps = {
  setValue: (start?: string, end?: string) => void;
  emitChange: () => void;
};

/**
 * @zh-CN 时间范围值，包含开始时间和结束时间
 * @en-US Time range value, containing start and end time
 */
export type TimeRangeValue = {
  start: string | undefined;
  end: string | undefined;
};

/** dayjs 解析时间字符串所需的日期前缀，使 HH:mm 和 HH:mm:ss 格式均可被正确比较 */
export const TIME_PREFIX = '1970-01-01 ';
