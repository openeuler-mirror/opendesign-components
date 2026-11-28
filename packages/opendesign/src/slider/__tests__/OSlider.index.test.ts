/**
 * OSlider 单组件契约测试。
 *
 * 本文件重点验证「unit 插槽」——即 useSlots → defineSlots 重构后
 * hasUnit computed 和 unit slot 渲染是否仍正确工作。
 *
 * 组织原则：
 *   1. 静态契约：按 types.ts prop 顺序
 *   2. 插槽契约：unit 插槽渲染
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import OSlider from '../OSlider.vue';
import { flush } from '../../../__tests__/_helpers/dom';

describe('静态契约（按 types.ts 属性）', () => {
  test('OSlider 根元素 class 包含 o-slider', async () => {
    const screen = render(OSlider);
    await flush();
    expect(screen.container.querySelector('.o-slider')).not.toBeNull();
  });

  test('OSlider modelValue - 渲染滑块按钮，默认 0', async () => {
    const screen = render(OSlider);
    await flush();
    const btn = screen.container.querySelector('.o-slider-btn');
    expect(btn).not.toBeNull();
  });

  test('OSlider min - 不影响渲染', async () => {
    const screen = render(OSlider, { props: { min: 10 } });
    await flush();
    expect(screen.container.querySelector('.o-slider')).not.toBeNull();
  });

  test('OSlider max - 不影响渲染', async () => {
    const screen = render(OSlider, { props: { max: 200 } });
    await flush();
    expect(screen.container.querySelector('.o-slider')).not.toBeNull();
  });

  test('OSlider step - 不影响渲染', async () => {
    const screen = render(OSlider, { props: { step: 5 } });
    await flush();
    expect(screen.container.querySelector('.o-slider')).not.toBeNull();
  });

  test('OSlider disabled - 注入 o-slider-disabled 类', async () => {
    const screen = render(OSlider, { props: { disabled: true } });
    await flush();
    expect((screen.container.querySelector('.o-slider') as HTMLElement).classList.contains('o-slider-disabled')).toBe(true);
  });

  test('OSlider showInput - 注入 o-slider-with-input 类且渲染 OInputNumber', async () => {
    const screen = render(OSlider, { props: { showInput: true } });
    await flush();
    const el = screen.container.querySelector('.o-slider') as HTMLElement;
    expect(el.classList.contains('o-slider-with-input')).toBe(true);
    expect(screen.container.querySelector('.o-slider-input-wrap')).not.toBeNull();
  });

  test('OSlider showStops - 注入 o-slider-with-stops 类且渲染间隔点', async () => {
    const screen = render(OSlider, { props: { showStops: true } });
    await flush();
    const el = screen.container.querySelector('.o-slider') as HTMLElement;
    expect(el.classList.contains('o-slider-with-stops')).toBe(true);
    expect(screen.container.querySelector('.o-slider-stop')).not.toBeNull();
  });

  test('OSlider range - 渲染两个滑块按钮', async () => {
    const screen = render(OSlider, { props: { range: true, modelValue: [20, 80] } });
    await flush();
    const buttons = screen.container.querySelectorAll('.o-slider-btn');
    expect(buttons.length).toBe(2);
  });

  test('OSlider direction=v - 注入 o-slider-vertical 类', async () => {
    const screen = render(OSlider, { props: { direction: 'v' } });
    await flush();
    expect((screen.container.querySelector('.o-slider') as HTMLElement).classList.contains('o-slider-vertical')).toBe(true);
  });

  test('OSlider unit prop - showInput 时渲染 unit 文本', async () => {
    const screen = render(OSlider, { props: { showInput: true, unit: 'px' } });
    await flush();
    const unitEl = screen.container.querySelector('.o-slider-input-unit');
    expect(unitEl).not.toBeNull();
    expect(unitEl?.textContent).toContain('px');
  });
});

// ============================================================================
// 插槽契约：验证 useSlots → defineSlots 重构后 unit 插槽渲染不受影响
// ============================================================================

describe('插槽契约（具名插槽）', () => {
  test('OSlider slot=unit - showInput 时渲染自定义 unit slot 内容', async () => {
    const screen = render(OSlider, {
      props: { showInput: true },
      slots: {
        unit: () => h('span', { class: 'custom-unit' }, '单位'),
      },
    });
    await flush();
    const unitWrap = screen.container.querySelector('.o-slider-input-unit');
    expect(unitWrap).not.toBeNull();
    expect(unitWrap?.querySelector('.custom-unit')?.textContent).toBe('单位');
  });

  test('OSlider slot=unit - 有 unit slot 时 hasUnit 为 true 且渲染 .o-slider-input-unit', async () => {
    const screen = render(OSlider, {
      props: { showInput: true },
      slots: {
        unit: () => '自定义单位',
      },
    });
    await flush();
    expect(screen.container.querySelector('.o-slider-input-unit')).not.toBeNull();
  });

  test('OSlider - 无 unit slot 且无 unit prop 时不渲染 .o-slider-input-unit', async () => {
    const screen = render(OSlider, { props: { showInput: true } });
    await flush();
    expect(screen.container.querySelector('.o-slider-input-unit')).toBeNull();
  });

  test('OSlider slot=unit - unit slot 优先于 unit prop 渲染', async () => {
    const screen = render(OSlider, {
      props: { showInput: true, unit: 'fallback' },
      slots: {
        unit: () => h('span', { class: 'slot-unit' }, 'slot'),
      },
    });
    await flush();
    const unitWrap = screen.container.querySelector('.o-slider-input-unit');
    expect(unitWrap?.querySelector('.slot-unit')).not.toBeNull();
    expect(unitWrap?.textContent).toContain('slot');
    expect(unitWrap?.textContent).not.toContain('fallback');
  });
});

describe('无障碍契约（ARIA）', () => {
  test('OSlider role=slider - 滑块按钮有 role=slider', async () => {
    const screen = render(OSlider, { props: { modelValue: 30 } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    expect(thumb.getAttribute('role')).toBe('slider');
  });

  test('OSlider aria-valuenow - 反映当前 modelValue', async () => {
    const screen = render(OSlider, { props: { modelValue: 42 } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    expect(thumb.getAttribute('aria-valuenow')).toBe('42');
  });

  test('OSlider aria-valuemin/max - 反映 min/max prop', async () => {
    const screen = render(OSlider, { props: { modelValue: 50, min: 10, max: 90 } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    expect(thumb.getAttribute('aria-valuemin')).toBe('10');
    expect(thumb.getAttribute('aria-valuemax')).toBe('90');
  });

  test('OSlider aria-orientation - direction=h 时为 horizontal', async () => {
    const screen = render(OSlider, { props: { modelValue: 50 } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    expect(thumb.getAttribute('aria-orientation')).toBe('horizontal');
  });

  test('OSlider aria-orientation - direction=v 时为 vertical', async () => {
    const screen = render(OSlider, { props: { modelValue: 50, direction: 'v' } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    expect(thumb.getAttribute('aria-orientation')).toBe('vertical');
  });

  test('OSlider aria-disabled - disabled 时为 true', async () => {
    const screen = render(OSlider, { props: { modelValue: 50, disabled: true } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    expect(thumb.getAttribute('aria-disabled')).toBe('true');
  });
});

describe('无障碍契约（ARIA）— 可访问名称', () => {
  test('OSlider 滑块设默认 aria-label', async () => {
    const screen = render(OSlider, { props: { modelValue: 30 } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    expect(thumb.getAttribute('aria-label')).toBeTruthy();
  });

  test('OSlider thumbProps - 显式传 aria-label key 时优先渲染', async () => {
    const screen = render(OSlider, { props: { modelValue: 30, thumbProps: { 'aria-label': '音量' } } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    expect(thumb.getAttribute('aria-label')).toBe('音量');
  });

  test('OSlider range - 双把手 aria-label 按实际值区分最小值 / 最大值（i18n 后缀）', async () => {
    const screen = render(OSlider, { props: { range: true, modelValue: [20, 80] } });
    await flush();
    const thumbs = screen.container.querySelectorAll('.o-slider-btn-wrap');
    expect(thumbs.length).toBe(2);
    expect(thumbs[0].getAttribute('aria-label')).toContain('（最小值）');
    expect(thumbs[0].getAttribute('aria-label')).not.toContain('（最大值）');
    expect(thumbs[1].getAttribute('aria-label')).toContain('（最大值）');
    expect(thumbs[1].getAttribute('aria-label')).not.toContain('（最小值）');
  });

  test('OSlider range - modelValue 初始即交叉（[70, 30]）时后缀仍与值方向匹配', async () => {
    const screen = render(OSlider, { props: { range: true, modelValue: [70, 30] } });
    await flush();
    const thumbs = screen.container.querySelectorAll('.o-slider-btn-wrap');
    // 第一个把手持有值 70，第二个持有值 30，后缀按值判定而非把手序号
    expect(thumbs[0].getAttribute('aria-label')).toContain('（最大值）');
    expect(thumbs[1].getAttribute('aria-label')).toContain('（最小值）');
  });

  test('OSlider range - thumbProps 传 aria-label 时后缀拼在调用者文案上', async () => {
    const screen = render(OSlider, { props: { range: true, modelValue: [20, 80], thumbProps: { 'aria-label': '价格区间' } } });
    await flush();
    const thumbs = screen.container.querySelectorAll('.o-slider-btn-wrap');
    expect(thumbs[0].getAttribute('aria-label')).toBe('价格区间 （最小值）');
    expect(thumbs[1].getAttribute('aria-label')).toBe('价格区间 （最大值）');
  });

  test('OSlider thumbProps - 组件接管的 key（range/modelValue）袋内同名 key 不生效', async () => {
    const screen = render(OSlider, { props: { range: true, modelValue: [20, 80], thumbProps: { range: false, modelValue: 5 } } });
    await flush();
    // range 仍由 OSlider 的 range prop 接管：双把手照常渲染
    const thumbs = screen.container.querySelectorAll('.o-slider-btn-wrap');
    expect(thumbs.length).toBe(2);
    // modelValue 同理：值镜像 OSlider prop，袋内同名 key 被丢弃
    expect(thumbs[0].getAttribute('aria-valuenow')).toBe('20');
    expect(thumbs[1].getAttribute('aria-valuenow')).toBe('80');
  });

  test('OSlider thumbProps - 未建模 key（title）原样转发给把手根元素', async () => {
    const screen = render(OSlider, { props: { modelValue: 30, thumbProps: { title: '把手提示' } } });
    await flush();
    const thumb = screen.container.querySelector('.o-slider-btn-wrap') as HTMLElement;
    // 袋内长尾 key 经 v-bind 展开落到 OSliderButton，未声明为 prop 时 fallthrough 到把手根元素
    expect(thumb.getAttribute('title')).toBe('把手提示');
  });
});
