import { Dialog as SheetPrimitive } from 'bits-ui'
import Content from './sheet-content.svelte'
import Description from './sheet-description.svelte'
import Footer from './sheet-footer.svelte'
import Header from './sheet-header.svelte'
import Title from './sheet-title.svelte'

export const Sheet = SheetPrimitive.Root
export const SheetTrigger = SheetPrimitive.Trigger
export const SheetClose = SheetPrimitive.Close
export { Content as SheetContent, Description as SheetDescription, Footer as SheetFooter, Header as SheetHeader, Title as SheetTitle }
