export interface NavFormLeaf {
  label: string;
  href: string;
  isVisible: boolean;
  opensInNewTab: boolean;
}

export interface NavFormItem extends NavFormLeaf {
  children: NavFormLeaf[];
}

export interface NavRow {
  id: string;
  parentId: string | null;
  label: string;
  href: string;
  position: number;
  isVisible: boolean;
  opensInNewTab: boolean;
}

const toLeaf = (row: NavRow): NavFormLeaf => ({
  label: row.label,
  href: row.href,
  isVisible: row.isVisible,
  opensInNewTab: row.opensInNewTab,
});

export function rowsToTree(rows: NavRow[]): NavFormItem[] {
  const sorted = [...rows].sort((a, b) => a.position - b.position);
  return sorted
    .filter((row) => row.parentId === null)
    .map((parent) => ({
      ...toLeaf(parent),
      children: sorted.filter((child) => child.parentId === parent.id).map(toLeaf),
    }));
}
