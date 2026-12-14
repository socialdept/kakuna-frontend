import { Tooltip as TooltipPrimitive } from 'bits-ui'
import Content from './tooltip-content.svelte'

export const TooltipProvider = TooltipPrimitive.Provider
export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger
export { Content as TooltipContent }
