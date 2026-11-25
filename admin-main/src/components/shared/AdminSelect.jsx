import { useEffect, useId, useRef, useState, Children, isValidElement } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export default function AdminSelect({
  value,
  onChange,
  children,
  disabled,
  id,
  name,
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listId = useId();

  const options = Children.toArray(children)
    .filter(isValidElement)
    .map((child) => ({
      value: child.props.value ?? "",
      label: child.props.children,
      disabled: child.props.disabled,
    }));

  const current =
    options.find((option) => String(option.value) === String(value ?? "")) ||
    options[0];

  const placeMenu = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 220 && rect.top > spaceBelow;
    setMenuStyle({
      position: "fixed",
      left: rect.left,
      width: rect.width,
      top: openUp ? undefined : rect.bottom + 6,
      bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
      zIndex: 80,
    });
  };

  useEffect(() => {
    if (!open) return undefined;
    placeMenu();
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onScroll);
    document.querySelector(".dash-main")?.addEventListener("scroll", onScroll);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onScroll);
      document.querySelector(".dash-main")?.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  return (
    <div className="admin-select" ref={rootRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="admin-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span>{current?.label ?? "Select"}</span>
        <ChevronDown />
      </button>
      {open &&
        menuStyle &&
        createPortal(
          <div
            id={listId}
            className="admin-select-menu"
            role="listbox"
            style={menuStyle}
            onMouseDown={(event) => event.stopPropagation()}
          >
            {options.map((option) => {
              const selected = String(option.value) === String(value ?? "");
              return (
                <button
                  key={`${option.value}-${option.label}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={option.disabled}
                  onClick={() => {
                    onChange?.({ target: { value: option.value, name } });
                    setOpen(false);
                  }}
                >
                  <span>{option.label}</span>
                  <Check />
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
