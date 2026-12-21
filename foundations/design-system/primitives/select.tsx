import { Select as BaseSelect } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";
import { fieldClass } from "./input";
import { menuItem, overlaySurface } from "./overlay";

type SelectOption<V extends string> = { value: V; label: string; disabled?: boolean };

/** A fixed single choice. Entity properties with search or multiple selection use Picker. */
export function Select<V extends string>({
  label,
  options,
  value,
  onChange,
  id,
  name,
  disabled,
  className,
}: {
  label: string;
  options: SelectOption<V>[];
  value: V;
  onChange: (value: V) => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <BaseSelect.Root
      items={options}
      value={value}
      name={name}
      disabled={disabled}
      onValueChange={(next) => { if (next !== null) onChange(next); }}
    >
      <BaseSelect.Trigger id={id} aria-label={label} className={cn(fieldClass, "justify-between gap-2 text-left text-label", className)}>
        <BaseSelect.Value className="truncate" />
        <BaseSelect.Icon render={<ChevronDown aria-hidden className="size-3.5 shrink-0 text-ink-muted" />} />
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner alignItemWithTrigger={false} align="end" sideOffset={4} collisionPadding={8} className="z-50">
          <BaseSelect.Popup className={cn(overlaySurface, "max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto")}>
            <BaseSelect.List>
              {options.map((option) => (
                <BaseSelect.Item key={option.value} value={option.value} disabled={option.disabled} className={menuItem}>
                  <BaseSelect.ItemText className="min-w-0 flex-1 truncate">{option.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className="ms-auto"><Check aria-hidden /></BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
