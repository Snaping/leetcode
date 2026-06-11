import { useTagStore } from '../../store/useTagStore';

/** 标签区头部：标题 + 新建根标签 */
export function TagManager() {
  const addTag = useTagStore((s) => s.addTag);

  const handleAdd = () => {
    const name = prompt('新建标签名称');
    if (name?.trim()) addTag(name.trim(), null);
  };

  return (
    <div className="section-head">
      <span>标签</span>
      <button className="icon-btn" title="新建根标签" onClick={handleAdd}>
        +
      </button>
    </div>
  );
}
