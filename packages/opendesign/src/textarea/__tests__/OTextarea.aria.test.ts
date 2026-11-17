/**
 * OTextarea 无障碍对象 prop（textareaProps）契约测试。
 *
 * 验证 OTextarea 消费层对 InTextarea textareaProps 的接线：
 * - 袋内 key 原样转发到内部原生 textarea；
 * - ②类兜底（用户 key 优先，没传时组件填默认）：aria-invalid 联动 color="danger"、
 *   aria-describedby 拼接表单项校验消息 id（用户 key 在前）；
 * - 组件接管的 key 在袋内不生效（一等 prop 赢，含缺席）；
 * - 缺省（不传）时 textarea 不渲染对应属性。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import { h, reactive, ref } from 'vue';
import OTextarea from '../OTextarea.vue';
import OForm from '../../form/OForm.vue';
import OFormItem from '../../form/OFormItem.vue';
import { flush } from '../../../__tests__/_helpers/dom';
import type { AttrPropsT } from '../../../../_utils/types';

/**
 * 渲染 OTextarea 并返回内部原生 textarea 元素。
 *
 * @param props 传给 OTextarea 的 props
 * @returns 内部 textarea 元素
 */
async function renderTextarea(props: Record<string, unknown> = {}) {
  const screen = render(OTextarea, { props });
  await flush();
  const textarea = screen.container.querySelector<HTMLTextAreaElement>('textarea');
  expect(textarea).not.toBeNull();
  return textarea as HTMLTextAreaElement;
}

/**
 * 渲染带必填校验的表单并返回表单 ref 与容器，供触发校验后断言 describedby 拼接。
 *
 * @param textareaProps OTextarea 的 textareaProps 对象（读取响应式源，值变化时随重渲染生效）
 * @returns 表单 ref 与渲染容器
 */
function renderFormWithTextarea(textareaProps: () => AttrPropsT) {
  const formRef = ref<any>(null);
  const model = reactive({ name: '' });
  const screen = render({
    render: () =>
      h(
        OForm,
        { ref: formRef, model, hasRequired: true, labelWidth: '80px' },
        {
          default: () =>
            h(OFormItem, { label: 'Name', field: 'name', required: true }, { default: () => h(OTextarea, { modelValue: '', textareaProps: textareaProps() }) }),
        },
      ),
  });
  return { screen, formRef };
}

describe('OTextarea textareaProps 对象 prop 契约', () => {
  test('缺省时不渲染任何 aria 透传属性', async () => {
    const textarea = await renderTextarea();
    expect(textarea.getAttribute('role')).toBeNull();
    expect(textarea.getAttribute('aria-label')).toBeNull();
    expect(textarea.getAttribute('aria-describedby')).toBeNull();
    expect(textarea.getAttribute('aria-invalid')).toBeNull();
    expect(textarea.getAttribute('aria-required')).toBeNull();
  });

  test('袋内 String 属性原样转发到 textarea', async () => {
    const textarea = await renderTextarea({
      textareaProps: {
        role: 'textbox',
        'aria-label': '备注',
      },
    });
    expect(textarea.getAttribute('role')).toBe('textbox');
    expect(textarea.getAttribute('aria-label')).toBe('备注');
  });

  test('袋内 Boolean 状态值渲染字符串形态', async () => {
    const textarea = await renderTextarea({ textareaProps: { 'aria-required': true } });
    expect(textarea.getAttribute('aria-required')).toBe('true');
  });

  test('组件接管的 key 在袋内不生效（一等 prop 赢，含缺席）', async () => {
    const textarea = await renderTextarea({
      placeholder: 'prop-placeholder',
      textareaProps: {
        placeholder: 'bag-placeholder',
        disabled: true,
      },
    });
    expect(textarea.getAttribute('placeholder')).toBe('prop-placeholder');
    expect(textarea.getAttribute('disabled')).toBeNull();
    // 一等 prop 未传时同样不透传袋内同名 key（组件拥有该 key 的缺席）
    const absent = await renderTextarea({ textareaProps: { placeholder: 'bag-placeholder' } });
    expect(absent.getAttribute('placeholder')).toBeNull();
  });

  test('color="danger" 时联动渲染 aria-invalid="true"', async () => {
    const textarea = await renderTextarea({ color: 'danger' });
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
  });

  test('袋内 aria-invalid 优先于 color 联动值', async () => {
    // 显式 false 表示校验已重新通过，不应被 color="danger" 的联动值覆盖
    const textarea = await renderTextarea({ color: 'danger', textareaProps: { 'aria-invalid': false } });
    expect(textarea.getAttribute('aria-invalid')).toBe('false');
  });

  test('袋内 aria-describedby 独立生效（不在表单项内时不拼接）', async () => {
    const textarea = await renderTextarea({ textareaProps: { 'aria-describedby': 'remark-error' } });
    expect(textarea.getAttribute('aria-describedby')).toBe('remark-error');
  });
});

describe('OTextarea textareaProps ②类兜底 — 表单项校验消息关联', () => {
  test('校验失败后兜底关联消息 id，用户 key 在前拼接', async () => {
    const textareaProps = ref<AttrPropsT>({});
    const { screen, formRef } = renderFormWithTextarea(() => textareaProps.value);
    await flush();
    // 校验前：无消息 → 无 describedby
    const textareaBefore = screen.container.querySelector('textarea') as HTMLElement;
    expect(textareaBefore.getAttribute('aria-describedby')).toBeNull();
    // 触发校验失败：兜底关联消息 id
    await formRef.value?.validate();
    await flush();
    const msg = screen.container.querySelector('.o-form-item-message') as HTMLElement;
    const textarea = screen.container.querySelector('textarea') as HTMLElement;
    expect(textarea.getAttribute('aria-describedby')).toBe(msg.getAttribute('id'));
    // 用户 key 在前、自动关联的校验消息在后，空格拼接
    textareaProps.value = { 'aria-describedby': 'custom-hint' };
    await flush();
    expect(textarea.getAttribute('aria-describedby')).toBe(`custom-hint ${msg.getAttribute('id')}`);
  });
});
