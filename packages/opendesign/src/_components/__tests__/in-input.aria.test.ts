/**
 * _components/in-input InInput 无障碍对象 prop（inputProps）契约测试。
 *
 * 验证收拢对象 prop 的渲染契约：
 * - 缺省（不传）时 input 上不渲染对应属性，避免向无障碍树注入多余语义；
 * - 袋内 key 原样透传到 input（含显式 false，保留 ARIA 状态语义）；
 * - 组件接管的 key（id/value/type/placeholder/readonly/disabled/aria-disabled）在袋内不生效：
 *   显式绑定在 v-bind 展开之后，一等 prop 赢（含缺席——一等 prop 未传时同样不透传袋内同名 key）。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import InInput from '../in-input/InInput.vue';
import { flush } from '../../../__tests__/_helpers/dom';

/**
 * 渲染 InInput 并返回内部原生 input 元素。
 *
 * @param props 传给 InInput 的 props
 * @returns 内部 input 元素
 */
async function renderInput(props: Record<string, unknown> = {}) {
  const screen = render(InInput, { props });
  await flush();
  const input = screen.container.querySelector<HTMLInputElement>('input');
  expect(input).not.toBeNull();
  return input as HTMLInputElement;
}

describe('InInput inputProps 对象 prop 契约', () => {
  test('缺省时不渲染任何 aria 透传属性', async () => {
    const input = await renderInput();
    // 未传对象 prop 时不应向 input 注入 role / aria-* 属性
    // （aria-disabled 镜像 disabled，缺省同样不渲染）
    expect(input.getAttribute('role')).toBeNull();
    expect(input.getAttribute('aria-label')).toBeNull();
    expect(input.getAttribute('aria-expanded')).toBeNull();
    expect(input.getAttribute('aria-haspopup')).toBeNull();
    expect(input.getAttribute('aria-controls')).toBeNull();
    expect(input.getAttribute('aria-activedescendant')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-required')).toBeNull();
    expect(input.getAttribute('aria-disabled')).toBeNull();
  });

  test('袋内 String 属性原样透传到 input', async () => {
    const input = await renderInput({
      inputProps: {
        role: 'combobox',
        'aria-label': '搜索',
        'aria-haspopup': 'listbox',
        'aria-controls': 'panel-1',
        'aria-activedescendant': 'option-2',
        'aria-describedby': 'input-error',
      },
    });
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-label')).toBe('搜索');
    expect(input.getAttribute('aria-haspopup')).toBe('listbox');
    expect(input.getAttribute('aria-controls')).toBe('panel-1');
    expect(input.getAttribute('aria-activedescendant')).toBe('option-2');
    expect(input.getAttribute('aria-describedby')).toBe('input-error');
  });

  test('袋内显式传 Boolean 状态值时渲染字符串形态', async () => {
    // 显式 false 在 ARIA 语义中有意义（弹层收起 / 校验重新通过），必须渲染出来
    const input = await renderInput({
      inputProps: {
        'aria-expanded': true,
        'aria-invalid': false,
        'aria-required': false,
      },
    });
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(input.getAttribute('aria-required')).toBe('false');
  });

  test('组件接管的 key 在袋内不生效（一等 prop 赢，含缺席）', async () => {
    const input = await renderInput({
      placeholder: 'prop-placeholder',
      inputProps: {
        placeholder: 'bag-placeholder',
        type: 'password',
        disabled: true,
        readonly: true,
      },
    });
    // placeholder / type / disabled / readonly 均为组件接管的 key：
    // 一等 prop 优先；一等 prop 未传时也不透传袋内同名 key（组件拥有该 key 的缺席）
    expect(input.getAttribute('placeholder')).toBe('prop-placeholder');
    expect(input.getAttribute('type')).toBe('text');
    expect(input.getAttribute('disabled')).toBeNull();
    expect(input.getAttribute('readonly')).toBeNull();
  });

  test('id 双通道：inputId 一等 prop 优先，未传时取袋内 id', async () => {
    const bagOnly = await renderInput({ inputProps: { id: 'bag-id' } });
    expect(bagOnly.getAttribute('id')).toBe('bag-id');
    const both = await renderInput({ inputId: 'prop-id', inputProps: { id: 'bag-id' } });
    expect(both.getAttribute('id')).toBe('prop-id');
  });

  test('disabled 时镜像渲染 aria-disabled="true"，袋内同名 key 不生效', async () => {
    const input = await renderInput({ disabled: true });
    expect(input.getAttribute('aria-disabled')).toBe('true');
    // aria-disabled 是跟随 disabled 状态的组件自有输出，袋内同名 key 无法伪造
    const bag = await renderInput({ inputProps: { 'aria-disabled': 'false' } });
    expect(bag.getAttribute('aria-disabled')).toBeNull();
  });
});
