import { DropdownMenu as MenuPrimitive } from 'bits-ui'
import Content from './dropdown-menu-content.svelte'
import Item from './dropdown-menu-item.svelte'
import Label from './dropdown-menu-label.svelte'
import Separator from './dropdown-menu-separator.svelte'

export const DropdownMenu = MenuPrimitive.Root
export const DropdownMenuTrigger = MenuPrimitive.Trigger
export const DropdownMenuGroup = MenuPrimitive.Group
export { Content as DropdownMenuContent, Item as DropdownMenuItem, Label as DropdownMenuLabel, Separator as DropdownMenuSeparator }
