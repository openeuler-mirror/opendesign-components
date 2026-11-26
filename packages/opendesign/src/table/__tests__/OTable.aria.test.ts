/**
 * OTable 无障碍契约（ARIA）测试。
 *
 * 验证 tableProps 袋的落点契约：`<table>` 是表格语义的正确落点，
 * 袋内 key（aria-label / 长尾属性）必须落到内层 `<table>` 而非组件根
 * （外层 div）——透传通道只到根，表格命名走袋。
 */
import { test, expect, describe } from 'vitest';
import { render } from 'vitest-browser-vue';
import OTable from '../OTable.vue';
import { flush } from '../../../__tests__/_helpers/dom';

const columns = [
  { key: 'a', label: 'A列' },
  { key: 'b', label: 'B列' },
];
const data = [
  { a: 1, b: 2 },
  { a: 3, b: 4 },
];

describe('无障碍契约（ARIA）', () => {
  test('tableProps 袋内 aria-label 落到内层 <table>，不落组件根', async () => {
    const screen = render(OTable, { props: { columns, data, tableProps: { 'aria-label': '统计表' } } });
    await flush();
    const table = screen.container.querySelector('table') as HTMLElement;
    expect(table.getAttribute('aria-label')).toBe('统计表');
    // 根（外层 div）不经袋——袋的落点只有 <table>
    const root = screen.container.querySelector('.o-table') as HTMLElement;
    expect(root.getAttribute('aria-label')).toBeNull();
  });

  test('tableProps 袋内未建模 key 原样落 <table>', async () => {
    const screen = render(OTable, { props: { columns, data, tableProps: { 'data-track': 'table-1' } } });
    await flush();
    const table = screen.container.querySelector('table') as HTMLElement;
    expect(table.getAttribute('data-track')).toBe('table-1');
  });

  test('未传 tableProps 时 <table> 不渲染袋内属性，根元素 attrs 透传通道不受影响', async () => {
    const screen = render(OTable, { props: { columns, data, 'data-root': 'root-1' } });
    await flush();
    const table = screen.container.querySelector('table') as HTMLElement;
    expect(table.getAttribute('data-track')).toBeNull();
    const root = screen.container.querySelector('.o-table') as HTMLElement;
    // 根元素透传通道独立于袋
    expect(root.getAttribute('data-root')).toBe('root-1');
  });
});
