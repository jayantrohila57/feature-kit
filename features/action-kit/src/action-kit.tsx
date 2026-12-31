"use client";

import { AccountAction } from "./account-action";
import { AccountMenu } from "./account-menu";
import { ActionButton } from "./action-button";
import { ActionGroup } from "./action-group";
import { SignOutButton } from "./sign-out-button";
import { ThemeButton } from "./theme-button";

export const ActionKit = {
  Group: ActionGroup,
  Button: ActionButton,
  ThemeButton,
  AccountMenu,
  AccountAction,
  SignOutButton,
};
