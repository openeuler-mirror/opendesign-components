/**
 * OFigure ARIA 无障碍契约测试。
 *
 * 覆盖：role=figure（纯媒体容器语义）与可访问名称（aria-label 透传 / alt 回退 /
 * 链接模式让位保留原生 link 语义；显式透传 + 链接模式属透传固有覆盖，已知边界）。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import OFigure from '../OFigure.vue';
import { flush } from '../../../__tests__/_helpers/dom';

describe('ARIA — OFigure', () => {
  test('非链接模式根设 role="figure"，纯媒体容器语义可被无障碍树识别', async () => {
    const screen = render(OFigure, { props: { src: 'a.png' } });
    await flush();
    const el = screen.container.querySelector('.o-figure') as HTMLElement;
    expect(el.getAttribute('role')).toBe('figure');
  });

  test('链接模式不输出 role="figure"，保留原生 link 语义', async () => {
    const screen = render(OFigure, { props: { src: 'a.png', href: 'https://example.com' } });
    await flush();
    const el = screen.container.querySelector('a.o-figure') as HTMLElement;
    expect(el).toBeTruthy();
    expect(el.getAttribute('role')).toBeNull();
  });

  test('aria-label 透传时作为可访问名称', async () => {
    const screen = render(OFigure, { props: { src: 'a.png' }, attrs: { 'aria-label': '架构图' } });
    await flush();
    const el = screen.container.querySelector('.o-figure') as HTMLElement;
    expect(el.getAttribute('aria-label')).toBe('架构图');
  });

  test('未透传 aria-label 时回退 alt 文本作为可访问名称', async () => {
    const screen = render(OFigure, { props: { src: 'a.png', alt: '产品截图' } });
    await flush();
    const el = screen.container.querySelector('.o-figure') as HTMLElement;
    expect(el.getAttribute('aria-label')).toBe('产品截图');
  });

  test('aria-label 与 alt 皆未传时无 aria-label 属性；链接模式默认亦不输出', async () => {
    const bare = render(OFigure, { props: { src: 'a.png' } });
    await flush();
    const bareEl = bare.container.querySelector('.o-figure') as HTMLElement;
    expect(bareEl.getAttribute('aria-label')).toBeNull();

    // 链接模式默认让位：不与链接文本语义重复输出（未透传时无属性、无 role）
    const link = render(OFigure, { props: { src: 'a.png', href: 'https://example.com' } });
    await flush();
    const linkEl = link.container.querySelector('.o-figure') as HTMLElement;
    expect(linkEl.getAttribute('aria-label')).toBeNull();
  });

  test('链接模式显式透传 aria-label 时属性落在 a 上（已知边界，默认让位可被透传覆盖）', async () => {
    // 已知边界：删平铺 prop 后「链接模式恒不输出」降级为默认行为——用户显式透传
    // 同名属性覆盖模板的 undefined 绑定，落在 <a> 上（Vue 透传固有覆盖，维护者裁决接受；
    // <a aria-label> 覆盖链接文本作可访问名称本身是合法 ARIA 用法）
    const link = render(OFigure, { props: { src: 'a.png', href: 'https://example.com' }, attrs: { 'aria-label': '链接图' } });
    await flush();
    const linkEl = link.container.querySelector('a.o-figure') as HTMLElement;
    expect(linkEl.getAttribute('aria-label')).toBe('链接图');
    expect(linkEl.getAttribute('role')).toBeNull();
  });
});
