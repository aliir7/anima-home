"use client";

import { useDataFilters } from "@/hooks/useDataFilters";
import FilterDropdown from "../Filters/FilterDropDown";

export function ProjectFilters({ options }: { options: { label: string; value: string }[] }) {
  const { currentCategory, setFilter } = useDataFilters();
  return (
    <div className="bg-card border-border flex flex-col justify-between gap-3 rounded-2xl border p-4 md:flex-row md:items-center">
      <div className="flex flex-col gap-3 md:flex-row">
        <FilterDropdown
          className="w-full md:w-auto"
          title="دسته‌بندی پروژه‌ها"
          placeholder="همه پروژه‌ها"
          options={options}
          currentValue={currentCategory}
          onChange={(val) => setFilter("category", val)}
        />
      </div>
    </div>
  );
}

export function ResetProjectFilter() {
  const { currentCategory, setFilter } = useDataFilters();
  return currentCategory ? <button type="button" className="text-primary min-h-11 cursor-pointer underline underline-offset-4" onClick={() => setFilter("category", null)}>نمایش همه پروژه‌ها</button> : null;
}
