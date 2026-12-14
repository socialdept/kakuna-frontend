import { Select as SelectPrimitive } from 'bits-ui'
import Content from './select-content.svelte'
import Item from './select-item.svelte'
import Trigger from './select-trigger.svelte'

export const Select = SelectPrimitive.Root
export { Content as SelectContent, Item as SelectItem, Trigger as SelectTrigger }
