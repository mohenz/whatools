import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

// Bloom 7.1: 체크박스·라디오는 클릭 영역 40px(모바일 44px). 라벨 전체를 클릭 영역으로 쓴다.
const CHOICE = "min-h-11 cursor-pointer gap-2 py-1 md:min-h-10";

export function RadioChoice({ id, value, children, className }: { id: string; value: string; children: React.ReactNode; className?: string }) {
  return (
    <Label
      htmlFor={id}
      className={cn(CHOICE, "rounded-md border px-3 leading-snug has-data-[state=checked]:border-foreground has-data-[state=checked]:bg-accent", className)}
    >
      <RadioGroupItem id={id} value={value} />
      {children}
    </Label>
  );
}

export function CheckChoice({
  id,
  checked,
  onCheckedChange,
  children,
  describedBy,
  invalid,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: React.ReactNode;
  describedBy?: string;
  invalid?: boolean;
}) {
  return (
    <Label htmlFor={id} className={cn(CHOICE, "items-start py-2.5 leading-snug font-normal")}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v === true)}
        aria-describedby={describedBy}
        aria-invalid={invalid ? true : undefined}
        className="mt-0.5"
      />
      {children}
    </Label>
  );
}
