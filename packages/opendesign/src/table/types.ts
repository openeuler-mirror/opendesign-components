import { StyleValue, ExtractPropTypes, PropType } from 'vue';
import type { AttrPropsT } from '../_utils/types';

export interface TableColumnT {
  key: string;
  label?: string;
  style?: StyleValue;
}

export type TableRowT = {
  key?: string | number;
  /** 树形懒加载时指示本行是否有子节点 */
  hasChildren?: boolean;
  /** 子节点列表 */
  children?: TableRowT[];
} & Record<string, unknown>;

export interface TableCellT {
  value: unknown;
  key: string | number;
  colspan?: number;
  rowspan?: number;
  last?: boolean;
}

export type CellSpanT = (
  rowIndex: number,
  columnIndex: number,
  rowData?: TableRowT,
  column?: TableColumnT,
) => { rowspan?: number; colspan?: number } | undefined;

export const TableBorderTypes = ['all', 'row', 'column', 'frame', 'row-column', 'row-frame', 'column-frame', 'none'] as const;
export type TableBorderT = (typeof TableBorderTypes)[number];

export const tableProps = {
  /**
   * @zh-CN 表头数据
   * @en-US Table header data
   */
  columns: {
    type: Array as PropType<TableColumnT[] | string[]>,
  },
  /**
   * @zh-CN 表格数据
   * @en-US Table data
   */
  data: {
    type: Array as PropType<TableRowT[]>,
  },
  /**
   * @zh-CN 表格边框
   * @en-US Table border
   * @default 'row'
   */
  border: {
    type: String as PropType<TableBorderT>,
    default: 'row',
  },
  /**
   * @zh-CN 表格斑马纹，仅body中无纵向合并单元格时生效
   * @en-US Table striping, taking effect only when there are no vertically merged cells in the table body.
   * @since 1.2.0
   */
  stripe: {
    type: Boolean,
    default: false,
  },
  /**
   * @zh-CN 是否使用小尺寸
   * @en-US Use small size
   */
  small: {
    type: Boolean,
  },
  /**
   * @zh-CN 单元格合并（不含表头）
   * @en-US Cell merge (excluding header)
   */
  cellSpan: {
    type: Function as PropType<CellSpanT>,
  },
  /**
   * @zh-CN 空数据提示文本
   * @en-US Empty data prompt text
   */
  emptyLabel: {
    type: String,
  },
  /**
   * @zh-CN 是否显示加载中状态
   * @en-US Whether to show loading state
   */
  loading: {
    type: Boolean,
  },
  /**
   * @zh-CN 加载中提示文本
   * @en-US Loading prompt text
   */
  loadingLabel: {
    type: String,
  },
  /**
   * @zh-CN 是否高亮当前行
   * @en-US Whether to highlight the current row
   */
  highlightCurrentRow: {
    type: Boolean,
    default: false,
  },
  /**
   * @zh-CN 透传给内层 `<table>` 元素的属性袋，如 { 'aria-label': '统计表' }。
   * 袋内 key 是 DOM 属性名（kebab-case，与 inputProps 等袋一致）。
   * `<table>` 上无组件建模 key，全部 key 原样落到 `<table>` 元素；
   * 组件根元素（外层 div）不接收袋内 key，仍走 attrs 透传通道。
   * @en-US Attribute bag forwarded to the inner `<table>` element,
   * e.g. { 'aria-label': 'Stats' }. Keys are DOM attribute names (kebab-case).
   * No takeover keys on `<table>` — all keys land on the table element as-is.
   * @since NEXT
   */
  tableProps: {
    type: Object as PropType<AttrPropsT>,
  },
} as const;

export type TablePropsT = ExtractPropTypes<typeof tableProps>;
