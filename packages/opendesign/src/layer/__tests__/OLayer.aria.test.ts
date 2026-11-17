/**
 * OLayer ARIA 无障碍契约测试。
 *
 * opt-in role 契约（attrs 透传口径）：role 不声明 prop，用户写 `role="dialog"`
 * 等透传落浮层根，未写则 DOM 上没有 role 属性——OLayer 是 OLoading / OFigure /
 * OImageViewer 等非对话框浮层的公共底座，无条件设置 role="dialog" 会把它们错误
 * 地标为模态对话框。`dialog` 角色时组件联动输出 aria-modal="true"（②类兜底，
 * 用户显式传 aria-modal 时用户值优先）。
 */
import { test, expect, describe, afterEach } from 'vitest';
import { render } from 'vitest-browser-vue';
import OLayer from '../OLayer.vue';
import { flush } from '../../../__tests__/_helpers/dom';

const cleanup = () => {
  document.body.querySelectorAll(':scope > .o-layer').forEach((el) => el.remove());
};

describe('ARIA — 浮层根', () => {
  afterEach(cleanup);

  test('未传 role - 浮层根无 role 属性（不污染非对话框消费方）', async () => {
    const screen = render(OLayer, { props: { visible: true, wrapper: null }, slots: { default: () => 'L' } });
    await flush();
    const layer = screen.container.querySelector('.o-layer') as HTMLElement;
    expect(layer.getAttribute('role')).toBeNull();
    expect(layer.getAttribute('aria-modal')).toBeNull();
  });

  test('role="dialog" - 浮层根设 role=dialog 且 aria-modal=true', async () => {
    const screen = render(OLayer, {
      props: { visible: true, wrapper: null },
      attrs: { role: 'dialog' },
      slots: { default: () => 'D' },
    });
    await flush();
    const layer = screen.container.querySelector('.o-layer') as HTMLElement;
    expect(layer.getAttribute('role')).toBe('dialog');
    expect(layer.getAttribute('aria-modal')).toBe('true');
  });

  test('role="tooltip" - 浮层根设 role=tooltip 且无 aria-modal', async () => {
    const screen = render(OLayer, {
      props: { visible: true, wrapper: null },
      attrs: { role: 'tooltip' },
      slots: { default: () => 'T' },
    });
    await flush();
    const layer = screen.container.querySelector('.o-layer') as HTMLElement;
    expect(layer.getAttribute('role')).toBe('tooltip');
    expect(layer.getAttribute('aria-modal')).toBeNull();
  });

  test('用户透传 aria-modal 显式值覆盖组件联动值（用户 key 优先）', async () => {
    const screen = render(OLayer, {
      props: { visible: true, wrapper: null },
      attrs: { role: 'dialog', 'aria-modal': 'false' },
      slots: { default: () => 'M' },
    });
    await flush();
    const layer = screen.container.querySelector('.o-layer') as HTMLElement;
    // aria-modal=true 只是 dialog 角色的联动兜底，用户显式传值时以用户为准
    expect(layer.getAttribute('role')).toBe('dialog');
    expect(layer.getAttribute('aria-modal')).toBe('false');
  });
});
