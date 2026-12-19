<script lang="ts" module>
	import type { SignUpInput } from '@atproto/oauth-provider-api'
	import type { WithOptionalLocale } from '$lib/api'

	export type SignUpViewData = WithOptionalLocale<SignUpInput>
</script>

<script lang="ts">
	import HashIcon from '@lucide/svelte/icons/hash'
	import EmailField from '$lib/components/forms/fields/email-field.svelte'
	import NewHandleField, { composeHandle } from '$lib/components/forms/fields/new-handle-field.svelte'
	import NewPasswordField from '$lib/components/forms/fields/new-password-field.svelte'
	import TextField from '$lib/components/forms/fields/text-field.svelte'
	import FormShell from '$lib/components/forms/form-shell.svelte'
	import AuthShell from '$lib/components/layouts/auth-shell.svelte'
	import { Progress } from '$lib/components/ui/progress'
	import { getCustomization } from '$lib/customization'
	import { readSignUpPrefill } from '$lib/handle'
	import { t } from '$lib/i18n.svelte'
	import SignUpDisclaimer from './sign-up-disclaimer.svelte'

	// The reference's SignUpView and SignUpWizard: the handle first, so its availability check catches the likeliest
	// failure before the account step, then the account. kakuna has no captcha, so there is no third step.
	let {
		rememberDefault,
		onBack,
		onValidateNewHandle,
		onDone,
	}: {
		rememberDefault?: boolean
		onBack?: () => void
		onValidateNewHandle: (data: { handle: string }) => void | PromiseLike<void>
		onDone: (data: SignUpViewData) => void | PromiseLike<void>
	} = $props()

	const { availableUserDomains = [], inviteCodeRequired = true, links } = getCustomization()

	const count = 2
	let step = $state(1)
	// Every step's values, kept so going Back and Next again restores what was typed. A link can fill in the handle,
	// email and invite code with ?handle=, ?email= and ?inviteCode=.
	let values = $state<{ handle?: string; email?: string; password?: string; inviteCode?: string }>(
		readSignUpPrefill(window.location.search),
	)
	let handleDone = $state<string>()

	type CredentialValues = { email: string; password: string; inviteCode?: string }
</script>

<AuthShell title={t('Sign up')} subtitle={t('We\'re so excited to have you join us!')}>
	{#key step}
		<div class="flex flex-col">
			<div class="mb-4 flex flex-col gap-2">
				<p class="text-muted-foreground text-sm">{t('Step {currentPosition} of {count}', { currentPosition: step, count })}</p>
				<Progress value={(step / count) * 100} class="h-1" />
			</div>

			{#if step === 1}
				<h2 class="mb-4 text-xl font-medium">{t('Choose a username')}</h2>
				<FormShell
					class="grow"
					{onBack}
					backLabel={t('Back')}
					submitLabel={t('Next')}
					onValues={(next) => (values.handle = composeHandle(next))}
					handler={async (formValues) => {
						const handle = composeHandle(formValues)
						if (!handle) throw new Error(t('Invalid handle'))
						values.handle = handle
						await onValidateNewHandle({ handle })
						handleDone = handle
						step = 2
					}}
				>
					<NewHandleField domains={availableUserDomains} defaultHandle={values.handle} required autofocus />
					<p class="text-muted-foreground text-sm">
						{t('You can change this username to any domain name you control after your account is set up.')}
					</p>
				</FormShell>
			{:else}
				<h2 class="mb-4 text-xl font-medium">{t('Your account')}</h2>
				<FormShell
					class="grow"
					onBack={() => (step = 1)}
					backLabel={t('Back')}
					submitLabel={t('Sign up')}
					onValues={(next) => {
						const v = next as Partial<CredentialValues>
						values.email = v.email
						values.password = v.password
						values.inviteCode = v.inviteCode
					}}
					handler={async (formValues) => {
						const { email, password, inviteCode } = formValues as unknown as CredentialValues
						if (inviteCodeRequired && !inviteCode) throw new Error(t('Invite code is required'))
						if (!handleDone) {
							step = 1
							return
						}
						await onDone({
							handle: handleDone,
							email,
							password,
							remember: rememberDefault,
							inviteCode: inviteCode || undefined,
						} as SignUpViewData)
					}}
				>
					{#if inviteCodeRequired}
						<TextField
							name="inviteCode"
							value={values.inviteCode ?? ''}
							label={t('Invite code')}
							autofocus
							title={t('Invite code')}
							placeholder={t('example-com-xxxxx-xxxxx')}
							required
							enterkeyhint="next"
						>
							{#snippet icon()}<HashIcon class="size-5" />{/snippet}
						</TextField>
					{/if}
					<EmailField
						name="email"
						value={values.email ?? ''}
						label={t('Email')}
						autofocus={!inviteCodeRequired}
						autocomplete={'username email' as 'email'}
						enterkeyhint="next"
						required
					/>
					<NewPasswordField name="password" value={values.password ?? ''} label={t('Password')} enterkeyhint="next" required />
					<SignUpDisclaimer {links} />
				</FormShell>
			{/if}
		</div>
	{/key}
</AuthShell>
