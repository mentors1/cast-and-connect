import { useState, useRef, useEffect } from "react";
import { useAdmin } from "./admin-context";
import { Check, X, Pencil } from "lucide-react";

interface EditableTextProps {
  value: string;
  onSave: (newValue: string) => void;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  multiline?: boolean;
  children?: React.ReactNode;
}

export function EditableText({
  value,
  onSave,
  as: Tag = "span",
  className = "",
  multiline = false,
  children,
}: EditableTextProps) {
  const { isAdmin } = useAdmin();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  if (!isAdmin) {
    return <Tag className={className}>{children ?? value}</Tag>;
  }

  if (isEditing) {
    return (
      <div className="relative inline-block w-full">
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setDraft(value);
                setIsEditing(false);
              }
              if (e.key === "Enter" && e.metaKey) {
                onSave(draft);
                setIsEditing(false);
              }
            }}
            className="w-full bg-white/10 backdrop-blur-sm border-2 border-primary rounded-lg p-3 text-inherit font-inherit resize-y min-h-[80px]"
            style={{ fontSize: "inherit", fontFamily: "inherit", fontWeight: "inherit", lineHeight: "inherit" }}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setDraft(value);
                setIsEditing(false);
              }
              if (e.key === "Enter") {
                onSave(draft);
                setIsEditing(false);
              }
            }}
            className="w-full bg-white/10 backdrop-blur-sm border-2 border-primary rounded-lg p-2 text-inherit font-inherit"
            style={{ fontSize: "inherit", fontFamily: "inherit", fontWeight: "inherit", lineHeight: "inherit" }}
          />
        )}
        <div className="flex gap-1 mt-2 justify-end">
          <button
            onClick={() => {
              onSave(draft);
              setIsEditing(false);
            }}
            className="bg-green-500 hover:bg-green-600 text-white rounded-full p-1.5 shadow-lg transition-colors"
            title="Save"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setDraft(value);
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
    <Tag
      className={`${className} cursor-pointer relative group/edit`}
      onClick={() => setIsEditing(true)}
    >
      {children ?? value}
      <span className="absolute -top-2 -right-2 opacity-0 group-hover/edit:opacity-100 transition-opacity bg-primary text-white rounded-full p-1 shadow-lg z-30 pointer-events-none">
        <Pencil className="w-3 h-3" />
      </span>
    </Tag>
  );
}
