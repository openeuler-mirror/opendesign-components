/**
 * OInput 无障碍对象 prop（inputProps）契约测试。
 *
 * 验证 OInput 消费层对 InInput inputProps 的接线：
 * - 袋内 key 原样转发到内部原生 input；
 * - ②类兜底（用户 key 优先，没传时组件填默认）：aria-invalid 联动 color="danger"、
 *   aria-describedby 拼接表单项校验消息 id（用户 key 在前）；
 * - 组件接管的 key 在袋内不生效（一等 prop 赢，含缺席）；
 * - 缺省（不传）时 input 不渲染对应属性。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import { h, reactive, ref } from 'vue';
import OInput from '../OInput.vue';
import OForm from '../../form/OForm.vue';
import OFormItem from '../../form/OFormItem.vue';
import { flush } from '../../../__tests__/_helpers/dom';
import type { AttrPropsT } from '../../../../_utils/types';

/**
 * 渲染 OInput 并返回内部原生 input 元素。
 *
 * @param props 传给 OInput 的 props
 * @returns 内部 input 元素
 */
async function renderInput(props: Record<string, unknown> = {}) {
  const screen = render(OInput, { props });
  await flush();
  const input = screen.container.querySelector<HTMLInputElement>('input');
  expect(input).not.toBeNull();
  return input as HTMLInputElement;
}

/**
 * 渲染带必填校验的表单并返回表单 ref 与容器，供触发校验后断言 describedby 拼接。
 *
 * @param inputProps OInput 的 inputProps 对象（读取响应式源，值变化时随重渲染生效）
 * @returns 表单 ref、渲染容器与表单 model
 */
function renderFormWithInput(inputProps: () => AttrPropsT) {
  const formRef = ref<any>(null);
  const model = reactive({ name: '' });
  const screen = render({
    render: () =>
      h(
        OForm,
        { ref: formRef, model, hasRequired: true, labelWidth: '80px' },
        {
          default: () =>
            h(OFormItem, { label: 'Name', field: 'name', required: true }, { default: () => h(OInput, { modelValue: '', inputProps: inputProps() }) }),
        },
      ),
  });
  return { screen, formRef };
}

describe('OInput inputProps 对象 prop 契约', () => {
  test('缺省时不渲染任何 aria 透传属性', async () => {
    const input = await renderInput();
    expect(input.getAttribute('role')).toBeNull();
    expect(input.getAttribute('aria-label')).toBeNull();
    expect(input.getAttribute('aria-expanded')).toBeNull();
    expect(input.getAttribute('aria-haspopup')).toBeNull();
    expect(input.getAttribute('aria-controls')).toBeNull();
    expect(input.getAttribute('aria-activedescendant')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-required')).toBeNull();
  });

  test('袋内 String 属性原样转发到 input', async () => {
    const input = await renderInput({
      inputProps: {
        role: 'combobox',
        'aria-label': '搜索',
        'aria-haspopup': 'listbox',
        'aria-controls': 'panel-1',
        'aria-activedescendant': 'option-2',
      },
    });
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-label')).toBe('搜索');
    expect(input.getAttribute('aria-haspopup')).toBe('listbox');
    expect(input.getAttribute('aria-controls')).toBe('panel-1');
    expect(input.getAttribute('aria-activedescendant')).toBe('option-2');
  });

  test('袋内 Boolean 状态值渲染字符串形态', async () => {
    const input = await renderInput({ inputProps: { 'aria-required': true } });
    expect(input.getAttribute('aria-required')).toBe('true');
  });

  test('组件接管的 key 在袋内不生效（一等 prop 赢，含缺席）', async () => {
    const input = await renderInput({
      placeholder: 'prop-placeholder',
      inputProps: {
        placeholder: 'bag-placeholder',
        disabled: true,
      },
    });
    expect(input.getAttribute('placeholder')).toBe('prop-placeholder');
    expect(input.getAttribute('disabled')).toBeNull();
    // 一等 prop 未传时同样不透传袋内同名 key（组件拥有该 key 的缺席）
    const absent = await renderInput({ inputProps: { placeholder: 'bag-placeholder' } });
    expect(absent.getAttribute('placeholder')).toBeNull();
  });

  test('color="danger" 时联动渲染 aria-invalid="true"', async () => {
    const input = await renderInput({ color: 'danger' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  test('袋内 aria-invalid 优先于 color 联动值', async () => {
    // 显式 false 表示校验已重新通过，不应被 color="danger" 的联动值覆盖
    const input = await renderInput({ color: 'danger', inputProps: { 'aria-invalid': false } });
    expect(input.getAttribute('aria-invalid')).toBe('false');
  });

  test('袋内 aria-describedby 独立生效（不在表单项内时不拼接）', async () => {
    const input = await renderInput({ inputProps: { 'aria-describedby': 'input-error' } });
    expect(input.getAttribute('aria-describedby')).toBe('input-error');
  });
});

describe('OInput inputProps ②类兜底 — 表单项校验消息关联', () => {
  test('校验失败后兜底关联消息 id，用户 key 在前拼接', async () => {
    const inputProps = ref<AttrPropsT>({});
    const { screen, formRef } = renderFormWithInput(() => inputProps.value);
    await flush();
    // 校验前：无消息 → 无 describedby
    const inputBefore = screen.container.querySelector('.o_input-input') as HTMLElement;
    expect(inputBefore.getAttribute('aria-describedby')).toBeNull();
    // 触发校验失败：兜底关联消息 id
    await formRef.value?.validate();
    await flush();
    const msg = screen.container.querySelector('.o-form-item-message') as HTMLElement;
    const input = screen.container.querySelector('.o_input-input') as HTMLElement;
    expect(input.getAttribute('aria-describedby')).toBe(msg.getAttribute('id'));
    // 用户 key 在前、自动关联的校验消息在后，空格拼接
    inputProps.value = { 'aria-describedby': 'custom-hint' };
    await flush();
    expect(input.getAttribute('aria-describedby')).toBe(`custom-hint ${msg.getAttribute('id')}`);
  });
});
