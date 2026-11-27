import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Section, Subsection } from "./section";

const fruits = [
  { label: "Apple", value: "apple" },
  { label: "Banana", value: "banana" },
  { label: "Orange", value: "orange" },
];

export function FormsSection() {
  const [otp, setOtp] = useState("123");
  const [sliderValue, setSliderValue] = useState<number[]>([42]);

  return (
    <Section
      id="forms"
      title="Forms & inputs"
      description="Tactile card-surface inputs with crisp border contrast and a 44px touch target that settles to 36px on fine pointers."
    >
      <Subsection
        title="Text inputs"
        className="grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <Field className="w-full">
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Ada Lovelace"
            aria-describedby="name-description"
          />
          <FieldDescription id="name-description">
            Your display name.
          </FieldDescription>
        </Field>
        <Field className="w-full">
          <FieldLabel htmlFor="bio">Bio</FieldLabel>
          <Textarea
            id="bio"
            autoComplete="off"
            placeholder="Tell us about yourself"
          />
        </Field>
        <Field data-invalid="true" className="w-full">
          <FieldLabel htmlFor="email">
            Email <span className="text-destructive">(required)</span>
          </FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid="true"
            aria-describedby="email-error"
            placeholder="ada@example.com"
          />
          <FieldError id="email-error">Enter a valid email address.</FieldError>
        </Field>
      </Subsection>
      <Subsection
        title="Selects & groups"
        className="grid w-full gap-5 sm:grid-cols-2"
      >
        <Field className="w-full">
          <FieldLabel htmlFor="fruit-select">Fruit</FieldLabel>
          <Select items={fruits} defaultValue="apple">
            <SelectTrigger id="fruit-select" className="w-full">
              <SelectValue placeholder="Fruit" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {fruits.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field className="w-full">
          <FieldLabel htmlFor="native-option">Native select</FieldLabel>
          <NativeSelect id="native-option" className="w-full" disabled>
            <NativeSelectOption value="a">Option A</NativeSelectOption>
            <NativeSelectOption value="b">Option B</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field className="w-full">
          <FieldLabel htmlFor="component-search">Search</FieldLabel>
          <InputGroup className="w-full">
            <InputGroupAddon>
              <MagnifyingGlassIcon />
            </InputGroupAddon>
            <InputGroupInput
              id="component-search"
              placeholder="Search components…"
            />
          </InputGroup>
        </Field>
        <Field className="w-full">
          <FieldLabel htmlFor="verification-code">Verification code</FieldLabel>
          <InputOTP
            id="verification-code"
            maxLength={6}
            value={otp}
            onChange={setOtp}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </Field>
      </Subsection>
      <Subsection
        title="Choices & sliders"
        className="grid w-full gap-6 border border-border-strong bg-card p-5 md:grid-cols-2"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2">
            <Checkbox id="terms" defaultChecked />
            <Label htmlFor="terms" className="max-sm:min-h-11">
              Accept terms
            </Label>
          </div>
          <RadioGroup
            defaultValue="comfortable"
            aria-label="Density"
            className="flex w-auto gap-4"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="default" id="r1" />
              <Label htmlFor="r1" className="max-sm:min-h-11">
                Default
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="comfortable" id="r2" />
              <Label htmlFor="r2" className="max-sm:min-h-11">
                Comfortable
              </Label>
            </div>
          </RadioGroup>
          <div className="flex items-center gap-2">
            <Switch id="airplane" />
            <Label htmlFor="airplane" className="max-sm:min-h-11">
              Airplane mode
            </Label>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm leading-snug font-medium">Opacity</span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {sliderValue[0]}%
            </span>
          </div>
          <Slider
            aria-label="Opacity"
            value={sliderValue}
            onValueChange={(v) =>
              setSliderValue(Array.isArray(v) ? [...v] : [v])
            }
            className="w-full"
          />
        </div>
        <FieldGroup className="md:col-span-2">
          <Field orientation="horizontal" className="items-center">
            <Switch
              id="notifications-field"
              defaultChecked
              aria-describedby="notifications-field-description"
            />
            <div className="flex flex-col gap-0.5">
              <FieldLabel
                htmlFor="notifications-field"
                className="max-sm:min-h-11"
              >
                Notifications
              </FieldLabel>
              <FieldDescription id="notifications-field-description">
                Send a digest when design tokens change.
              </FieldDescription>
            </div>
          </Field>
        </FieldGroup>
      </Subsection>
    </Section>
  );
}
