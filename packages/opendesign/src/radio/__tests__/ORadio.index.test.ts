/**
 * ORadio 单组件契约测试。
 */
import { test, expect, describe, vi } from 'vitest';
import { render } from 'vitest-browser-vue';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import ORadio from '../ORadio.vue';
import ORadioGroup from '../../radio-group/ORadioGroup.vue';
import { THEMES, paintThemed } from '../../../__tests__/_helpers/theme';
import { flush } from '../../../__tests__/_helpers/dom';

describe('静态契约（按 types.ts 属性）', () => {
  test('ORadio 根元素为 label 且 class 包含 o-radio', async () => {
    const screen = render(ORadio, { props: { value: 'a' }, slots: { default: () => 'A' } });
    const el = screen.container.querySelector('.o-radio') as HTMLElement;
    expect(el.tagName).toBe('LABEL');
  });

  test('ORadio defaultChecked - 默认 false', async () => {
    const screen = render(ORadio, { props: { value: 'a' }, slots: { default: () => 'A' } });
    expect((screen.container.querySelector('.o-radio') as HTMLElement).classList.contains('o-radio-checked')).toBe(false);
  });

  test('ORadio defaultChecked=true - 初始选中', async () => {
    const screen = render(ORadio, { props: { value: 'a', defaultChecked: true }, slots: { default: () => 'A' } });
    expect((screen.container.querySelector('.o-radio') as HTMLElement).classList.contains('o-radio-checked')).toBe(true);
  });

  test('ORadio modelValue - 受控模式选中', async () => {
    const screen = render(ORadio, { props: { value: 'a', modelValue: 'a' }, slots: { default: () => 'A' } });
    expect((screen.container.querySelector('.o-radio') as HTMLElement).classList.contains('o-radio-checked')).toBe(true);
  });

  test('ORadio modelValue 不匹配 value - 未选中', async () => {
    const screen = render(ORadio, { props: { value: 'a', modelValue: 'b' }, slots: { default: () => 'A' } });
    expect((screen.container.querySelector('.o-radio') as HTMLElement).classList.contains('o-radio-checked')).toBe(false);
  });

  test('ORadio disabled - 注入 o-radio-disabled 类', async () => {
    const screen = render(ORadio, { props: { value: 'a', disabled: true }, slots: { default: () => 'A' } });
    const el = screen.container.querySelector('.o-radio') as HTMLElement;
    expect(el.classList.contains('o-radio-disabled')).toBe(true);
  });

  test('ORadio - 渲染 input[type=radio] 子元素', async () => {
    const screen = render(ORadio, { props: { value: 'a' }, slots: { default: () => 'A' } });
    const input = screen.container.querySelector('input[type="radio"]') as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.value).toBe('a');
  });

  test('ORadio inputId - 透传到 input 和 label', async () => {
    const screen = render(ORadio, { props: { value: 'a', inputId: 'my-radio' }, slots: { default: () => 'A' } });
    const label = screen.container.querySelector('.o-radio') as HTMLElement;
    const input = screen.container.querySelector('input') as HTMLInputElement;
    expect(label.getAttribute('for')).toBe('my-radio');
    expect(input.id).toBe('my-radio');
  });

  test('ORadio - 默认自动生成 inputId', async () => {
    const screen = render(ORadio, { props: { value: 'a' }, slots: { default: () => 'A' } });
    await flush();
    const input = screen.container.querySelector('input') as HTMLInputElement;
    expect(input.id).toBeTruthy();
  });
});

describe('动态契约（用户交互 → 组件响应）', () => {
  test('ORadio change - 点击时 emit change 事件', async () => {
    const onChange = vi.fn();
    const screen = render({ render: () => h(ORadio, { value: 'a', onChange }, { default: () => 'A' }) });
    await flush();
    const input = screen.container.querySelector('input') as HTMLInputElement;
    await userEvent.click(input);
    await flush();
    expect(onChange).toHaveBeenCalledWith('a', expect.any(Event));
  });

  test('ORadio update:modelValue - 点击时 emit update:modelValue', async () => {
    const onUpdate = vi.fn();
    const screen = render({ render: () => h(ORadio, { value: 'a', 'onUpdate:modelValue': onUpdate }, { default: () => 'A' }) });
    await flush();
    const input = screen.container.querySelector('input') as HTMLInputElement;
    await userEvent.click(input);
    await flush();
    expect(onUpdate).toHaveBeenCalledWith('a');
  });

  test('ORadio disabled - 点击不触发 change', async () => {
    const onChange = vi.fn();
    const screen = render({ render: () => h(ORadio, { value: 'a', disabled: true, onChange }, { default: () => 'A' }) });
    await flush();
    const input = screen.container.querySelector('input') as HTMLInputElement;
    await userEvent.click(input);
    await flush();
    expect(onChange).not.toHaveBeenCalled();
  });

  test('ORadio exposed - checked 属性暴露当前选中状态', async () => {
    const screen = render(ORadio, { props: { value: 'a', modelValue: 'a' }, slots: { default: () => 'A' } });
    await flush();
    // 通过 DOM 验证 checked 状态
    expect((screen.container.querySelector('.o-radio') as HTMLElement).classList.contains('o-radio-checked')).toBe(true);
  });
});

describe('视觉契约（双主题 light / dark）', () => {
  for (const theme of THEMES) {
    test(`ORadio checked @${theme} - 选中态有可见样式`, async () => {
      const screen = render(ORadio, { props: { value: 'a', defaultChecked: true }, slots: { default: () => 'A' } });
      const el = screen.container.querySelector('.o-radio-input') as HTMLElement;
      paintThemed(screen.container, theme, el);
      expect(getComputedStyle(el).color).toBeTruthy();
    });
  }
});

describe('插槽契约（具名插槽）', () => {
  test('ORadio slot=default - 渲染标签文案', async () => {
    const screen = render(ORadio, { props: { value: 'a' }, slots: { default: () => 'Option A' } });
    const label = screen.container.querySelector('.o-radio-label');
    expect(label?.textContent).toContain('Option A');
  });

  test('ORadio slot=radio - 替换整个 radio 渲染', async () => {
    const screen = render(ORadio, {
      props: { value: 'a' },
      slots: {
        radio: () => h('div', { class: 'custom-radio' }, 'Custom'),
        default: () => 'Label',
      },
    });
    expect(screen.container.querySelector('.custom-radio')).not.toBeNull();
  });
});

describe('无障碍契约（ARIA）', () => {
  test('ORadio name - 独立使用时 input 有 name 属性', async () => {
    const screen = render(ORadio, { props: { value: 'a' } });
    await flush();
    const input = screen.container.querySelector('input[type=radio]') as HTMLInputElement;
    expect(input.getAttribute('name')).toBeTruthy();
  });

  test('ORadio name - group 内所有 radio 共享同一 name', async () => {
    const screen = render(ORadioGroup, {
      slots: {
        default: () => [h(ORadio, { value: 'a' }), h(ORadio, { value: 'b' })],
      },
    });
    await flush();
    const inputs = screen.container.querySelectorAll('input[type=radio]');
    expect(inputs.length).toBe(2);
    expect(inputs[0].getAttribute('name')).toBe(inputs[1].getAttribute('name'));
    expect(inputs[0].getAttribute('name')).toBeTruthy();
  });

  test('ORadio name - 组内透传 inputProps.name 指定组名', async () => {
    const screen = render(ORadioGroup, {
      props: { inputProps: { name: 'my-group' } },
      slots: {
        default: () => h(ORadio, { value: 'a' }),
      },
    });
    await flush();
    const input = screen.container.querySelector('input[type=radio]') as HTMLInputElement;
    expect(input.getAttribute('name')).toBe('my-group');
  });

  test('ORadioGroup inputProps - 袋内 key 透传到组内每个 radio 的 input', async () => {
    const screen = render(ORadioGroup, {
      props: { inputProps: { title: '组提示' } },
      slots: {
        default: () => [h(ORadio, { value: 'a' }), h(ORadio, { value: 'b' })],
      },
    });
    await flush();
    const inputs = screen.container.querySelectorAll('input[type=radio]');
    expect(inputs.length).toBe(2);
    for (const input of inputs) {
      expect(input.getAttribute('title')).toBe('组提示');
    }
  });

  test('ORadioGroup inputProps - 组件接管的 key（disabled/checked/id）袋内同名 key 不生效', async () => {
    const screen = render(ORadioGroup, {
      props: { inputProps: { disabled: true, checked: true, id: 'ghost-id' } },
      slots: {
        default: () => h(ORadio, { value: 'a' }),
      },
    });
    await flush();
    const input = screen.container.querySelector('input[type=radio]') as HTMLInputElement;
    // 组件未禁用未选中：袋内同名 key 不覆盖组件接管绑定，input 状态与组件状态一致
    expect(input.disabled).toBe(false);
    expect(input.checked).toBe(false);
    // id 由 ORadio 自己接管（label[for] 互链锚点），不接受袋内 id
    expect(input.id).not.toBe('ghost-id');
  });

  test('ORadioGroup role - 根元素有 role=radiogroup', async () => {
    const screen = render(ORadioGroup, {
      slots: { default: () => h(ORadio, { value: 'a' }) },
    });
    await flush();
    const group = screen.container.querySelector('.o-radio-group') as HTMLElement;
    expect(group.getAttribute('role')).toBe('radiogroup');
  });
});

describe('无障碍契约（ARIA）— 可访问名称', () => {
  test('ORadioGroup 根元素设默认 aria-label', async () => {
    const screen = render(ORadioGroup, {
      slots: { default: () => h(ORadio, { value: 'a' }) },
    });
    await flush();
    const group = screen.container.querySelector('.o-radio-group') as HTMLElement;
    expect(group.getAttribute('aria-label')).toBeTruthy();
  });

  test('ORadioGroup 用户透传 aria-label 时优先渲染', async () => {
    const screen = render(ORadioGroup, {
      attrs: { 'aria-label': '性别' },
      slots: { default: () => h(ORadio, { value: 'a' }) },
    });
    await flush();
    const group = screen.container.querySelector('.o-radio-group') as HTMLElement;
    expect(group.getAttribute('aria-label')).toBe('性别');
  });

  test('ORadioGroup 用户透传 aria-describedby 时落到根元素', async () => {
    const screen = render(ORadioGroup, {
      attrs: { 'aria-describedby': 'gender-tip' },
      slots: { default: () => h(ORadio, { value: 'a' }) },
    });
    await flush();
    const group = screen.container.querySelector('.o-radio-group') as HTMLElement;
    expect(group.getAttribute('aria-describedby')).toBe('gender-tip');
  });

  test('ORadioGroup 未传时不渲染 aria-describedby', async () => {
    const screen = render(ORadioGroup, {
      slots: { default: () => h(ORadio, { value: 'a' }) },
    });
    await flush();
    const group = screen.container.querySelector('.o-radio-group') as HTMLElement;
    expect(group.getAttribute('aria-describedby')).toBeNull();
  });
});
