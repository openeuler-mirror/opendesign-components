import { ComputedRef, InjectionKey, Ref } from 'vue';
import type { AttrPropsT } from '../../../_utils/types';

export const radioGroupInjectKey: InjectionKey<{
  realValue: Ref<string | number | boolean>;
  disabled: ComputedRef<boolean | undefined>;
  name: ComputedRef<string>;
  /**
   * 组下发的 input 属性袋：袋内 name 已由 name 注入专门处理（ORadio 的 :name 显式绑定在袋后接管），
   * 其余 key 由 ORadio 落到内部 input；组件未传 inputProps 时为 undefined
   */
  inputProps: ComputedRef<AttrPropsT | undefined>;
  updateModelValue: (val: string | number | boolean) => void;
  onChange: (val: string | number | boolean, ev: Event) => void;
}> = Symbol('provide-radio-group');
