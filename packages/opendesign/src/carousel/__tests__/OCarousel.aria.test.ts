/**
 * OCarousel ARIA 无障碍契约测试。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import { h } from 'vue';
import OCarousel from '../OCarousel.vue';
import { flush } from '../../../__tests__/_helpers/dom';

describe('ARIA — 轮播', () => {
  test('根设 role="region"', async () => {
    const screen = render(OCarousel, {
      props: { indicatorClick: true },
      slots: { default: () => [h('div', 'A'), h('div', 'B')] },
    });
    await flush();
    const root = screen.container.querySelector('.o-carousel') as HTMLElement;
    expect(root.getAttribute('role')).toBe('region');
  });

  test('aria-label 经 attrs 透传到根', async () => {
    const screen = render(OCarousel, {
      attrs: { 'aria-label': '轮播图' },
      slots: { default: () => h('div', 'A') },
    });
    await flush();
    const root = screen.container.querySelector('.o-carousel') as HTMLElement;
    expect(root.getAttribute('aria-label')).toBe('轮播图');
  });

  test('未传 aria-label 时不渲染该属性', async () => {
    const screen = render(OCarousel, { slots: { default: () => h('div', 'A') } });
    await flush();
    const root = screen.container.querySelector('.o-carousel') as HTMLElement;
    expect(root.getAttribute('aria-label')).toBeNull();
  });

  test('指示器镜像 aria-current="true"（仅当前项），并带第 N/共 M 张可访问名称', async () => {
    const screen = render(OCarousel, {
      slots: { default: () => [h('div', 'A'), h('div', 'B'), h('div', 'C')] },
    });
    await flush();
    const items = screen.container.querySelectorAll('.o-carousel-indicator-item');
    expect(items.length).toBe(3);
    const currents = Array.from(items).map((el) => el.getAttribute('aria-current'));
    expect(currents).toEqual(['true', null, null]);
    // 名称非空且可区分
    expect(items[0].getAttribute('aria-label')).toBeTruthy();
    expect(items[2].getAttribute('aria-label')).not.toBe(items[0].getAttribute('aria-label'));
  });

  test('指示器 indicatorClick=true 时带 role=button，默认（不可点击）无 role', async () => {
    const clickable = render(OCarousel, {
      props: { indicatorClick: true },
      slots: { default: () => [h('div', 'A'), h('div', 'B')] },
    });
    await flush();
    const item = clickable.container.querySelector('.o-carousel-indicator-item') as HTMLElement;
    // 可点击的指示器补 button 语义，可访问名称才能进无障碍树（GEO/AI 可读）
    expect(item.getAttribute('role')).toBe('button');

    const silent = render(OCarousel, {
      slots: { default: () => [h('div', 'A'), h('div', 'B')] },
    });
    await flush();
    const silentItem = silent.container.querySelector('.o-carousel-indicator-item') as HTMLElement;
    // 非交互时不宣称交互角色，避免无键盘支持的可聚焦伪按钮
    expect(silentItem.getAttribute('role')).toBeNull();
  });

  test('切换幻灯片后 aria-current 跟随移动', async () => {
    const screen = render(OCarousel, {
      props: { indicatorClick: true },
      slots: { default: () => [h('div', 'A'), h('div', 'B')] },
    });
    await flush();
    const items = screen.container.querySelectorAll('.o-carousel-indicator-item');
    (items[1] as HTMLElement).click();
    await flush();
    const currents = Array.from(items).map((el) => el.getAttribute('aria-current'));
    expect(currents).toEqual([null, 'true']);
  });
});
