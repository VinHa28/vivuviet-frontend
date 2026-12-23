import { Grid } from "antd";

/**
 * Giá trị `fixed` cho cột "Thao tác" của bảng admin: ghim phải từ 1024px (lg),
 * không ghim trên màn nhỏ hơn để cột này không che phần còn lại của bảng.
 */
export function useActionColumnFixed() {
  return Grid.useBreakpoint().lg === false ? undefined : "right";
}
