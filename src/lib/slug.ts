/** 将任意字符串归一化为 slug：小写、非字母数字转连字符、去首尾连字符 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
