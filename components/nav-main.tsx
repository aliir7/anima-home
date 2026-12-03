"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
    isActive?: boolean;
    items?: {
      title: string;
      url: string;
    }[];
  }[];
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const closeOnNavigation = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isMobile && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:px-2">
      <SidebarGroupLabel className="text-sidebar-foreground/75">مدیریت سایت</SidebarGroupLabel>

      <SidebarMenu className="gap-1.5 group-data-[collapsible=icon]:items-center">
        {items.map((item) => {
          /** ✅ حالت 1: آیتم ساده */
          if (!item.items?.length) {
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={item.isActive}
                  tooltip={{ children: item.title, side: "left", sideOffset: 12 }}
                  className="min-h-11 gap-3 rounded-xl text-start data-[active=true]:font-semibold group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! [&>svg]:size-5"
                >
                  <Link href={item.url} aria-label={item.title} aria-current={item.isActive ? "page" : undefined} onClick={closeOnNavigation}>
                    {item.icon && <item.icon aria-hidden="true" />}
                    <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          }

          /** ✅ حالت 2: آیتم دارای sub-menu */
          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={item.isActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton tooltip={{ children: item.title, side: "left", sideOffset: 12 }} aria-label={item.title} className="min-h-11 gap-3 rounded-xl text-start group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! [&>svg]:size-5">
                    {item.icon && <item.icon aria-hidden="true" />}
                    <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                    <ChevronRight className="ms-auto motion-safe:transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton asChild>
                          <Link href={subItem.url} onClick={closeOnNavigation}>
                            <span>{subItem.title}</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
