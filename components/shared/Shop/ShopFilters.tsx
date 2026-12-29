"use client";

import { useDataFilters } from "@/hooks/useDataFilters";
import FilterDropdown from "../Filters/FilterDropDown";
import SearchInput from "./Filters/SearchInput";

export default function ShopFilters({ options }: { options: { label: string; value: string }[] }) {
  const { currentCategory, currentQuery, setFilter } = useDataFilters();

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center">
      <SearchInput initialValue={currentQuery} onSearch={(val) => setFilter("query", val)} />
      <FilterDropdown
        className="w-full md:w-auto"
        title="دسته‌بندی"
        placeholder="همه دسته‌ها"
        options={options}
        currentValue={currentCategory}
        onChange={(val) => setFilter("category", val)}
      />
    </div>
  );
}
