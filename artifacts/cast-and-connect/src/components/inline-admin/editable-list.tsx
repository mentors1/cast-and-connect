import { useState } from "react";
import { useAdmin } from "./admin-context";
import { Pencil, Check, X, Plus, Trash2 } from "lucide-react";

interface EditableListProps {
  items: string[];
  onSave: (newItems: string[]) => void;
  icon?: React.ReactNode;
  className?: string;
  itemClassName?: string;
}

export function EditableList({
  items,
  onSave,
  icon,
  className = "",
  itemClassName = "",
}: EditableListProps) {
  const { isAdmin } = useAdmin();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<string[]>(items);

  if (!isAdmin) {
    return (
      <ul className={className}>
        {items.map((item, idx) => (
          <li key={idx} className={itemClassName}>
            {icon}
            <span className="text-foreground/80">{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (isEditing) {
    return (
      <div className="w-full">
        <ul className={className}>
          {draft.map((item, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) => {
                  const updated = [...draft];
                  updated[idx] = e.target.value;
                  setDraft(updated);
                }}
                className="flex-1 bg-white/10 backdrop-blur-sm border-2 border-primary rounded-lg p-2 text-sm"
              />
              <button
                onClick={() => setDraft(draft.filter((_, i) => i !== idx))}
                className="bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-colors shrink-0"
                title="Remove"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => setDraft([...draft, ""])}
            className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-3 py-1.5 shadow-lg transition-colors flex items-center gap-1 text-xs font-medium"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
          <div className="flex-1" />
          <button
            onClick={() => {
              onSave(draft.filter((d) => d.trim() !== ""));
              setIsEditing(false);
            }}
            className="bg-green-500 hover:bg-green-600 text-white rounded-full p-1.5 shadow-lg transition-colors"
            title="Save"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setDraft(items);
              setIsEditing(false);
            }}
            className="bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-colors"
            title="Cancel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <ul
      className={`${className} cursor-pointer relative group/edit`}
      onClick={() => {
        setDraft(items);
        setIsEditing(true);
      }}
    >
      {items.map((item, idx) => (
        <li key={idx} className={itemClassName}>
          {icon}
          <span className="text-foreground/80">{item}</span>
        </li>
      ))}
      <span className="absolute -top-2 -right-2 opacity-0 group-hover/edit:opacity-100 transition-opacity bg-primary text-white rounded-full p-1 shadow-lg z-30 pointer-events-none">
        <Pencil className="w-3 h-3" />
      </span>
    </ul>
  );
}
