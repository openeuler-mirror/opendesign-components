/**
 * _components/in-textarea InTextarea 无障碍对象 prop（textareaProps）契约测试。
 *
 * 验证收拢对象 prop 的渲染契约：
 * - 缺省（不传）时 textarea 上不渲染对应属性，避免向无障碍树注入多余语义；
 * - 袋内 key 原样透传到 textarea（含显式 false，保留 ARIA 状态语义）；
 * - 组件接管的 key（id/value/placeholder/readonly/disabled/rows/cols/aria-disabled）在袋内不生效：
 *   显式绑定在 v-bind 展开之后，一等 prop 赢（含缺席）。
 *
 * 与 InInput 的 inputProps 保持同构契约。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import InTextarea from '../in-textarea/InTextarea.vue';
import { flush } from '../../../__tests__/_helpers/dom';

/**
 * 渲染 InTextarea 并返回内部原生 textarea 元素。
 *
 * @param props 传给 InTextarea 的 props
 * @returns 内部 textarea 元素
 */
async function renderTextarea(props: Record<string, unknown> = {}) {
  const screen = render(InTextarea, { props });
  await flush();
  const textarea = screen.container.querySelector<HTMLTextAreaElement>('textarea');
  expect(textarea).not.toBeNull();
  return textarea as HTMLTextAreaElement;
}

describe('InTextarea textareaProps 对象 prop 契约', () => {
  test('缺省时不渲染任何 aria 透传属性', async () => {
    const textarea = await renderTextarea();
    // 未传对象 prop 时不应向 textarea 注入 role / aria-* 属性
    // （aria-disabled 镜像 disabled，缺省同样不渲染）
    expect(textarea.getAttribute('role')).toBeNull();
    expect(textarea.getAttribute('aria-label')).toBeNull();
    expect(textarea.getAttribute('aria-invalid')).toBeNull();
    expect(textarea.getAttribute('aria-required')).toBeNull();
    expect(textarea.getAttribute('aria-describedby')).toBeNull();
    expect(textarea.getAttribute('aria-disabled')).toBeNull();
  });

  test('袋内 String 属性原样透传到 textarea', async () => {
    const textarea = await renderTextarea({
      textareaProps: {
        role: 'textbox',
        'aria-label': '备注',
        'aria-describedby': 'remark-error',
      },
    });
    expect(textarea.getAttribute('role')).toBe('textbox');
    expect(textarea.getAttribute('aria-label')).toBe('备注');
    expect(textarea.getAttribute('aria-describedby')).toBe('remark-error');
  });

  test('袋内显式传 Boolean 状态值时渲染字符串形态', async () => {
    // 显式 false 表示校验已重新通过，应渲染
    const textarea = await renderTextarea({
      textareaProps: {
        'aria-invalid': true,
        'aria-required': false,
      },
    });
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    expect(textarea.getAttribute('aria-required')).toBe('false');
  });

  test('组件接管的 key 在袋内不生效（一等 prop 赢，含缺席）', async () => {
    const textarea = await renderTextarea({
      textareaProps: {
        placeholder: 'bag-placeholder',
        disabled: true,
        rows: 2,
        cols: 10,
      },
    });
    // placeholder / disabled / rows / cols 均为组件接管的 key：一等 prop 优先，
    // 一等 prop 未传时不透传袋内同名 key（rows 走默认值 4）
    expect(textarea.getAttribute('placeholder')).toBeNull();
    expect(textarea.getAttribute('disabled')).toBeNull();
    expect(textarea.getAttribute('rows')).toBe('4');
    expect(textarea.getAttribute('cols')).toBeNull();
  });

  test('id 双通道：textareaId 一等 prop 优先，未传时取袋内 id', async () => {
    const bagOnly = await renderTextarea({ textareaProps: { id: 'bag-id' } });
    expect(bagOnly.getAttribute('id')).toBe('bag-id');
    const both = await renderTextarea({ textareaId: 'prop-id', textareaProps: { id: 'bag-id' } });
    expect(both.getAttribute('id')).toBe('prop-id');
  });

  test('disabled 时镜像渲染 aria-disabled="true"，袋内同名 key 不生效', async () => {
    const textarea = await renderTextarea({ disabled: true });
    expect(textarea.getAttribute('aria-disabled')).toBe('true');
    // aria-disabled 是跟随 disabled 状态的组件自有输出，袋内同名 key 无法伪造
    const bag = await renderTextarea({ textareaProps: { 'aria-disabled': 'false' } });
    expect(bag.getAttribute('aria-disabled')).toBeNull();
  });
});
