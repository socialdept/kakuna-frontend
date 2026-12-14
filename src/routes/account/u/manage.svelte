<script lang="ts">
	import AtSignIcon from '@lucide/svelte/icons/at-sign'
	import LockIcon from '@lucide/svelte/icons/lock'
	import MailIcon from '@lucide/svelte/icons/mail'
	import MoonIcon from '@lucide/svelte/icons/moon'
	import ShieldAlertIcon from '@lucide/svelte/icons/shield-alert'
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
	import { t } from '$lib/i18n.svelte'
	import { getNotifications } from '$lib/notifications.svelte'

	// The reference's /account/u/:id/manage: the account's settings as a list of rows, each opening its dialog, with the
	// 2FA row opening in place to emailed codes and kakuna's authenticator apps, YubiKeys and backup codes. Each call toasts its outcome, as the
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
			[t('Verification email sent'), t('Check your inbox for the verification code.')],
			[t('Failed to send verification email'), t('Please try again in a moment.')],
		)
	const verifyConfirm = (email: string, token: string) =>
		mutate(
			() => auth.api.verifyEmailConfirm({ did, email, token }),
			[t('Email verified'), t('Your email address has been verified.')],
			[t('Failed to verify email'), t('Please check your verification code and try again.')],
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
					<span class="block min-w-0 font-medium">{t('Email not verified')}</span>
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
					{#snippet trigger({ props })}<Button {...props} variant="secondary" class="h-9">{t('Verify', undefined, 'verify email')}</Button>{/snippet}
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
					[t('Email change request sent'), t('Check your inbox.')],
					[t('Failed to request email change'), t('Please check the email address and try again.')],
				)}
			onUpdateConfirm={async ({ email, token }) => {
				await mutate(
					() => auth.api.updateEmailConfirm({ did, email, token }),
					[t('Email change successful'), t('You can now sign in with your new email.')],
					[t('Failed to change email'), t('Please check your reset code and try again.')],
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
						{t('If you update your email address, email 2FA (if enabled) will be disabled.')}
					</Notice>
				{/if}
			{/snippet}
			{#snippet trigger({ props })}
				<SettingsRow {...props} icon={MailIcon} value={account.email}>{t('Email address')}</SettingsRow>
			{/snippet}
		</UpdateEmailDialog>

		<UpdateHandleDialog
			{did}
			currentHandle={account.handle}
			domains={availableUserDomains}
			handler={async ({ handle }) => {
				await mutate(
					() => auth.api.updateHandle({ did, handle }),
					[t('Username updated'), t('Your username has been updated.')],
					[t('Failed to update username'), t('Please check the username and try again.')],
				)
			}}
		>
			{#snippet trigger({ props })}
				<SettingsRow {...props} icon={AtSignIcon}>
					{t('Username')}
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
						[t('Password reset email sent'), t('Check your inbox.')],
						[t('Failed to request password reset'), t('Please check the email address and try again.')],
					)
				}}
				onConfirm={async (data) => {
					await mutate(
						() => auth.api.confirmResetPassword(data),
						[t('Password reset successful'), t('You can now sign in with your new password.')],
						[t('Failed to reset password'), t('Please check your reset code and try again.')],
					)
				}}
			>
				{#snippet trigger({ props })}<SettingsRow {...props} icon={LockIcon}>{t('Password')}</SettingsRow>{/snippet}
			</UpdatePasswordDialog>
		{/if}

		<TwoFactorSection>
			{#snippet emailAction()}
				{#if account.email && account.emailAuthFactor}
					<DisableEmailAuthFactorDialog
						email={account.email}
						onRequest={async () => {
							try {
								await auth.api.disableEmailAuthFactor({ did })
								notify({
									title: t('Email login verification disabled'),
									description: t('You will no longer be prompted for a code to sign in.'),
								})
							} catch (err) {
								if (err instanceof SecondAuthenticationFactorRequiredError) return { tokenRequired: true }
								notifyError(err, { title: t('Failed to send security code'), description: t('Please try again in a moment.') })
								throw err
							}
						}}
						onConfirm={async ({ token }) => {
							await mutate(
								() => auth.api.disableEmailAuthFactor({ did, token }),
								[t('Email login verification disabled'), t('You will no longer be prompted for a code to sign in.')],
								(err) =>
									err instanceof SecondAuthenticationFactorRequiredError
										? null
										: [t('Failed to disable email login verification'), t('Please try again in a moment.')],
							)
						}}
					>
						{#snippet trigger({ props })}<Button {...props} variant="secondary" size="xs">{t('Turn off')}</Button>{/snippet}
					</DisableEmailAuthFactorDialog>
				{:else if account.emailVerified}
					<EnableEmailAuthFactorDialog
						onConfirm={async () => {
							await mutate(
								() => auth.api.enableEmailAuthFactor({ did }),
								[t('Email login verification enabled'), t('Your next login will require a code that is sent to your email address.')],
								[t('Failed to enable email login verification'), t('Please try again in a moment.')],
							)
						}}
					>
						{#snippet trigger({ props })}<Button {...props} variant="secondary" size="xs">{t('Turn on')}</Button>{/snippet}
					</EnableEmailAuthFactorDialog>
				{/if}
			{/snippet}
		</TwoFactorSection>

		{#if account.deactivated}
			<ReactivateAccountDialog
				onConfirm={async () => {
					await mutate(
						() => auth.api.reactivateAccount({ did }),
						[t('Account reactivated'), t('Your account is visible again.')],
						[t('Failed to reactivate account'), t('Please try again in a moment.')],
					)
				}}
			>
				{#snippet trigger({ props })}<SettingsRow {...props} icon={SunIcon}>{t('Reactivate account')}</SettingsRow>{/snippet}
			</ReactivateAccountDialog>
		{:else}
			<DeactivateAccountDialog
				onConfirm={async () => {
					await mutate(
						() => auth.api.deactivateAccount({ did }),
						[t('Account deactivated'), t('Your account is now deactivated.')],
						[t('Failed to deactivate account'), t('Please try again in a moment.')],
					)
				}}
			>
				{#snippet trigger({ props })}
					<SettingsRow {...props} icon={MoonIcon} variant="destructive">{t('Deactivate account')}</SettingsRow>
				{/snippet}
			</DeactivateAccountDialog>
		{/if}

		<DeleteAccountDialog
			handle={account.handle}
			email={account.email}
			onRequest={async () => {
				await mutate(
					() => auth.api.deleteAccountRequest({ did }),
					[t('Confirmation email sent'), t('Check your inbox for the confirmation code.')],
					[t('Failed to send confirmation email'), t('Please try again in a moment.')],
				)
			}}
			onConfirm={async ({ token, password }) => {
				await mutate(
					() => auth.api.deleteAccountConfirm({ did, token, password }),
					[t('Account deleted'), t('Your account and all associated data have been deleted.')],
					[t('Failed to delete account'), t('Please check your code and password, then try again.')],
				)
			}}
		>
			{#snippet trigger({ props })}
				<SettingsRow {...props} icon={TrashIcon} variant="destructive">{t('Delete account')}</SettingsRow>
			{/snippet}
		</DeleteAccountDialog>
	</div>
</div>
