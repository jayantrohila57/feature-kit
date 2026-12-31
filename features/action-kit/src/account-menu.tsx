"use client";

import { LoaderCircle, LogOut, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AccountIdentity, ActionDescriptor, ActionVariant } from "./action.types";
import { Confirmation } from "./action-confirmation";
import { useAction } from "./action-runner";
import { ActionTooltip } from "./action-tooltip";

export function AccountMenu({
  identity,
  accountHref,
  accountLabel = "Account",
  menuLabel = "Account menu",
  variant = "icon",
  signOut,
  children,
  errorMessage = "Could not sign out. Try again.",
}: {
  identity?: AccountIdentity;
  accountHref?: string;
  accountLabel?: string;
  menuLabel?: string;
  variant?: ActionVariant;
  signOut: ActionDescriptor;
  children?: ReactNode;
  errorMessage?: string;
}) {
  const runner = useAction(signOut);
  return (
    <>
      <DropdownMenu>
        <ActionTooltip variant={variant} label={menuLabel}>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size={variant === "icon" ? "icon" : "default"}
                aria-label={menuLabel}
                title={menuLabel}
                aria-busy={runner.pending}
              />
            }
          >
            {runner.pending ? (
              <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
            ) : (
              <Avatar size="sm">
                {identity?.image && <AvatarImage src={identity.image} alt="" />}
                <AvatarFallback>
                  {identity?.initials ?? <UserRound aria-hidden="true" className="size-3.5" />}
                </AvatarFallback>
              </Avatar>
            )}
            {variant === "full" && (identity?.name ?? accountLabel)}
          </DropdownMenuTrigger>
        </ActionTooltip>
        <DropdownMenuContent align="end" className="min-w-44">
          {(identity?.name || identity?.subtitle) && (
            <>
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <span className="block font-medium text-foreground">{identity?.name}</span>
                  {identity?.subtitle && (
                    <span className="block truncate">{identity.subtitle}</span>
                  )}
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
            </>
          )}
          {accountHref && (
            <DropdownMenuItem render={<a href={accountHref} />}>
              <UserRound />
              {accountLabel}
            </DropdownMenuItem>
          )}
          {children}
          <DropdownMenuItem
            variant={signOut.destructive ? "destructive" : "default"}
            disabled={signOut.disabled || runner.pending}
            onClick={runner.request}
          >
            <LogOut />
            {signOut.label}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {runner.error && (
        <span role="alert" className="text-xs text-destructive">
          {errorMessage}
        </span>
      )}
      <Confirmation action={signOut} runner={runner} />
    </>
  );
}
