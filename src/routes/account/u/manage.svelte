<script lang="ts">
	import AtSignIcon from '@lucide/svelte/icons/at-sign'
	import LockIcon from '@lucide/svelte/icons/lock'
	import MailIcon from '@lucide/svelte/icons/mail'
	import MoonIcon from '@lucide/svelte/icons/moon'
	import ShieldAlertIcon from '@lucide/svelte/icons/shield-alert'
	import ShieldCheckIcon from '@lucide/svelte/icons/shield-check'
	import SunIcon from '@lucide/svelte/icons/sun'
	import TrashIcon from '@lucide/svelte/icons/trash'
	import DeactivateAccountDialog from '$lib/components/dialogs/deactivate-account-dialog.svelte'
	import DeleteAccountDialog from '$lib/components/dialogs/delete-account-dialog.svelte'
	import DisableEmailAuthFactorDialog from '$lib/components/dialogs/disable-email-auth-factor-dialog.svelte'
	import EnableEmailAuthFactorDialog from '$lib/components/dialogs/enable-email-auth-factor-dialog.svelte'
	import ReactivateAccountDialog from '$lib/components/dialogs/reactivate-account-dialog.svelte'
	import UpdateEmailDialog from '$lib/components/dialogs/update-email-dialog.svelte'
	import UpdateHandleDialog from '$lib/components/dialogs/update-handle-dialog.svelte'
	import UpdatePasswordDialog from '$lib/components/dialogs/update-password-dialog.svelte'
	import VerifyEmailDialog from '$lib/components/dialogs/verify-email-dialog.svelte'
	import Notice from '$lib/components/feedback/notice.svelte'
	import Handle from '$lib/components/identity/handle.svelte'
	import SettingsRow from '$lib/components/manage/settings-row.svelte'
	import TwoFactorSection from '$lib/components/manage/two-factor-section.svelte'
	import { Button } from '$lib/components/ui/button'
	import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from '$lib/components/ui/item'
	import { getAuthenticatedSession } from '$lib/account-app.svelte'
	import { SecondAuthenticationFactorRequiredError } from '$lib/api'
	import { getCustomization } from '$lib/customization'
	import { getNotifications } from '$lib/notifications.svelte'

	// The reference's /account/u/:id/manage: the account's settings as a list of rows, each opening its dialog, and
	// kakuna's authenticator apps, YubiKeys and backup codes below them. Each call toasts its outcome, as the
	// reference's mutations do, and the API's success hooks put the updated account in the session.
	const auth = getAuthenticatedSession()
	const { availableUserDomains = [], show2FaWarningOnEmailUpdate } = getCustomization()
	const { notify, notifyError } = getNotifications()

	const account = $derived(auth.account)
	const did = $derived(auth.account.did)

	/** Runs a call, then toasts its success or failure. The failure is rethrown, so the form shows it as well. */
	async function mutate<T>(
		call: () => Promise<T>,
		success: [string, string],
		failure: [string, string] | ((err: unknown) => [string, string] | null),
	): Promise<T> {
		try {
			const out = await call()
			notify({ title: success[0], description: success[1] })
			return out
		} catch (err) {
			const f = typeof failure === 'function' ? failure(err) : failure
			if (f) notifyError(err, { title: f[0], description: f[1] })
			throw err
		}
	}

	const verifyRequest = () =>
		mutate(
			() => auth.api.verifyEmailRequest({ did }),
			['Verification email sent', 'Check your inbox for the verification code.'],
			['Failed to send verification email', 'Please try again in a moment.'],
		)
	const verifyConfirm = (email: string, token: string) =>
		mutate(
			() => auth.api.verifyEmailConfirm({ did, email, token }),
			['Email verified', 'Your email address has been verified.'],
			['Failed to verify email', 'Please check your verification code and try again.'],
		)
</script>

<div class="flex flex-col gap-4">
	{#if account.email && !account.emailVerified}
		{@const email = account.email}
		<Item variant="outline" class="bg-muted/30 hover:bg-muted/30 w-full gap-4 px-4 py-3 text-left">
			<ItemMedia class="text-warning size-12">
				<ShieldAlertIcon aria-hidden="true" class="size-6" />
			</ItemMedia>
			<ItemContent class="min-w-0">
				<ItemTitle class="w-full text-base leading-snug">
					<span class="block min-w-0 font-medium">Email not verified</span>
				</ItemTitle>
			</ItemContent>
			<ItemActions>
				<VerifyEmailDialog
					{email}
					onRequest={async () => {
						await verifyRequest()
					}}
					onConfirm={async ({ token }) => {
						await verifyConfirm(email, token)
					}}
				>
					{#snippet trigger({ props })}<Button {...props} variant="secondary" class="h-9">Verify</Button>{/snippet}
				</VerifyEmailDialog>
			</ItemActions>
		</Item>
	{/if}

	<div role="list" data-slot="item-group" class="group/item-group flex w-full flex-col gap-4">
		<UpdateEmailDialog
			email={account.email}
			onUpdateRequest={() =>
				mutate(
					() => auth.api.updateEmailRequest({ did }),
					['Email change request sent', 'Check your inbox.'],
					['Failed to request email change', 'Please check the email address and try again.'],
				)}
			onUpdateConfirm={async ({ email, token }) => {
				await mutate(
					() => auth.api.updateEmailConfirm({ did, email, token }),
					['Email change successful', 'You can now sign in with your new email.'],
					['Failed to change email', 'Please check your reset code and try again.'],
				)
			}}
			onVerifyRequest={async () => {
				await verifyRequest()
			}}
			onVerifyConfirm={async ({ email, token }) => {
				await verifyConfirm(email, token)
			}}
		>
			{#snippet intro()}
				{#if show2FaWarningOnEmailUpdate}
					<Notice role="warning" class="text-sm">
						If you update your email address, email 2FA (if enabled) will be disabled.
					</Notice>
				{/if}
			{/snippet}
			{#snippet trigger({ props })}
				<SettingsRow {...props} icon={MailIcon} value={account.email}>Email address</SettingsRow>
			{/snippet}
		</UpdateEmailDialog>

		<UpdateHandleDialog
			{did}
			currentHandle={account.handle}
			domains={availableUserDomains}
			handler={async ({ handle }) => {
				await mutate(
					() => auth.api.updateHandle({ did, handle }),
					['Username updated', 'Your username has been updated.'],
					['Failed to update username', 'Please check the username and try again.'],
				)
			}}
		>
			{#snippet trigger({ props })}
				<SettingsRow {...props} icon={AtSignIcon}>
					Username
					{#snippet value()}<Handle handle={account.handle} />{/snippet}
				</SettingsRow>
			{/snippet}
		</UpdateHandleDialog>

		<!-- The reset-password request needs an email. An account without one, made by an administrator, has no row. -->
		{#if account.email}
			{@const email = account.email}
			<UpdatePasswordDialog
				currentUsername={email}
				onRequest={async () => {
					await mutate(
						() => auth.api.initiatePasswordReset({ identifier: email }),
						['Password reset email sent', 'Check your inbox.'],
						['Failed to request password reset', 'Please check the email address and try again.'],
					)
				}}
				onConfirm={async (data) => {
					await mutate(
						() => auth.api.confirmResetPassword(data),
						['Password reset successful', 'You can now sign in with your new password.'],
						['Failed to reset password', 'Please check your reset code and try again.'],
					)
				}}
			>
				{#snippet trigger({ props })}<SettingsRow {...props} icon={LockIcon}>Password</SettingsRow>{/snippet}
			</UpdatePasswordDialog>

			{#if account.emailAuthFactor}
				<DisableEmailAuthFactorDialog
					{email}
					onRequest={async () => {
						try {
							await auth.api.disableEmailAuthFactor({ did })
							notify({
								title: 'Email login verification disabled',
								description: 'You will no longer be prompted for a code to sign in.',
							})
						} catch (err) {
							if (err instanceof SecondAuthenticationFactorRequiredError) return { tokenRequired: true }
							notifyError(err, { title: 'Failed to send security code', description: 'Please try again in a moment.' })
							throw err
						}
					}}
					onConfirm={async ({ token }) => {
						await mutate(
							() => auth.api.disableEmailAuthFactor({ did, token }),
							['Email login verification disabled', 'You will no longer be prompted for a code to sign in.'],
							(err) =>
								err instanceof SecondAuthenticationFactorRequiredError
									? null
									: ['Failed to disable email login verification', 'Please try again in a moment.'],
						)
					}}
				>
					{#snippet trigger({ props })}
						<SettingsRow {...props} icon={ShieldCheckIcon} value="Enabled">Two-factor authentication (2FA)</SettingsRow>
					{/snippet}
				</DisableEmailAuthFactorDialog>
			{:else if !account.emailVerified}
				<SettingsRow disabled icon={ShieldAlertIcon} value="Verify email to enable">
					Two-factor authentication (2FA)
				</SettingsRow>
			{:else}
				<EnableEmailAuthFactorDialog
					onConfirm={async () => {
						await mutate(
							() => auth.api.enableEmailAuthFactor({ did }),
							['Email login verification enabled', 'Your next login will require a code that is sent to your email address.'],
							['Failed to enable email login verification', 'Please try again in a moment.'],
						)
					}}
				>
					{#snippet trigger({ props })}
						<SettingsRow {...props} icon={ShieldAlertIcon} value="Disabled">Two-factor authentication (2FA)</SettingsRow>
					{/snippet}
				</EnableEmailAuthFactorDialog>
			{/if}
		{/if}

		<TwoFactorSection />

		{#if account.deactivated}
			<ReactivateAccountDialog
				onConfirm={async () => {
					await mutate(
						() => auth.api.reactivateAccount({ did }),
						['Account reactivated', 'Your account is visible again.'],
						['Failed to reactivate account', 'Please try again in a moment.'],
					)
				}}
			>
				{#snippet trigger({ props })}<SettingsRow {...props} icon={SunIcon}>Reactivate account</SettingsRow>{/snippet}
			</ReactivateAccountDialog>
		{:else}
			<DeactivateAccountDialog
				onConfirm={async () => {
					await mutate(
						() => auth.api.deactivateAccount({ did }),
						['Account deactivated', 'Your account is now deactivated.'],
						['Failed to deactivate account', 'Please try again in a moment.'],
					)
				}}
			>
				{#snippet trigger({ props })}
					<SettingsRow {...props} icon={MoonIcon} variant="destructive">Deactivate account</SettingsRow>
				{/snippet}
			</DeactivateAccountDialog>
		{/if}

		<DeleteAccountDialog
			handle={account.handle}
			email={account.email}
			onRequest={async () => {
				await mutate(
					() => auth.api.deleteAccountRequest({ did }),
					['Confirmation email sent', 'Check your inbox for the confirmation code.'],
					['Failed to send confirmation email', 'Please try again in a moment.'],
				)
			}}
			onConfirm={async ({ token, password }) => {
				await mutate(
					() => auth.api.deleteAccountConfirm({ did, token, password }),
					['Account deleted', 'Your account and all associated data have been deleted.'],
					['Failed to delete account', 'Please check your code and password, then try again.'],
				)
			}}
		>
			{#snippet trigger({ props })}
				<SettingsRow {...props} icon={TrashIcon} variant="destructive">Delete account</SettingsRow>
			{/snippet}
		</DeleteAccountDialog>
	</div>
</div>
