<script lang="ts">
	import '$lib/prose.css'
	import type { Snippet } from 'svelte'
	import CustomizationName from '$lib/components/customization-name.svelte'
	import Trans from '$lib/components/i18n/trans.svelte'
	import AccountIdentifier from '$lib/components/identity/account-identifier.svelte'
	import LinkExternal from '$lib/components/utils/link-external.svelte'
	import { getAuthenticatedSession } from '$lib/account-app.svelte'
	import { getLocale } from '$lib/i18n.svelte'

	// The reference's About page. Like the reference, French gets its own hand-written page (-about/fr.tsx) and every
	// other locale gets the English page's messages from its catalog. The em dashes in Learn more are colons here, in
	// both languages, so those two English messages are kakuna's own.
	const authenticated = getAuthenticatedSession()
	const account = $derived(authenticated.account)
	const profileUrl = $derived(`https://bsky.app/profile/${account.handle ?? account.did}`)
</script>

{#snippet h2(children: Snippet)}<h2>{@render children()}</h2>{/snippet}
{#snippet h3(children: Snippet)}<h3>{@render children()}</h3>{/snippet}
{#snippet p(children: Snippet)}<p>{@render children()}</p>{/snippet}
{#snippet strong(children: Snippet)}<strong>{@render children()}</strong>{/snippet}
{#snippet ul(children: Snippet)}<ul>{@render children()}</ul>{/snippet}
{#snippet li(children: Snippet)}<li>{@render children()}</li>{/snippet}
{#snippet strongNowrap(children: Snippet)}<strong class="whitespace-nowrap">{@render children()}</strong>{/snippet}
{#snippet accountIdentifier()}<AccountIdentifier {account} />{/snippet}
{#snippet customizationName()}<CustomizationName />{/snippet}
{#snippet bskyApp(children: Snippet)}<LinkExternal class="underline" href="https://bsky.app">{@render children()}</LinkExternal>{/snippet}
{#snippet bskyProfile(children: Snippet)}<LinkExternal href={profileUrl}>{@render children()}</LinkExternal>{/snippet}
{#snippet bskySocial(children: Snippet)}<LinkExternal class="underline" href="https://bsky.social">{@render children()}</LinkExternal>{/snippet}
{#snippet atproto(children: Snippet)}<LinkExternal class="underline" href="https://atproto.com">{@render children()}</LinkExternal>{/snippet}

{#if getLocale() === 'fr'}
	<div class="prose prose-sm prose-app max-w-none">
		<section>
			<h2>Qu'est-ce qu'un compte Atmosphère ?</h2>
			<p>
				Un <strong>compte Atmosphère</strong> est votre identité personnelle sur l'Atmosphère. Pensez-y comme à un passeport
				numérique que vous possédez vraiment, pas lié à une seule application ou entreprise.
			</p>
		</section>

		<section>
			<h3>Utilisez-le avec plusieurs applications</h3>
			<p>
				Votre compte Atmosphère fonctionne avec le réseau social
				<LinkExternal href="https://bsky.app">Bluesky</LinkExternal> ainsi que toutes les autres applications sociales
				construites sur le même réseau.
			</p>
			<p>
				De la même manière que vous pouvez utiliser la même adresse e-mail pour vous connecter à différents sites web,
				votre compte Atmosphère vous permet de vous connecter à différentes applications sociales tout en conservant la
				même identité, les mêmes connexions et le même contenu.
			</p>
			<p>
				Lorsque vous voyez des options pour vous connecter avec un "compte Atmosphère" ou un "pseudo Internet" sur
				d'autres applications, vous pouvez utiliser votre compte existant
				<strong class="whitespace-nowrap"><AccountIdentifier {account} /></strong>
				plutôt que d'en créer un nouveau.
			</p>
		</section>

		<section>
			<h3>Qu'est-ce qui le rend spécial</h3>
			<p>
				La grande différence&nbsp;: vos données ne sont pas enfermées dans une seule application. Contrairement aux
				comptes de médias sociaux traditionnels, où vos données appartiennent à la plateforme, avec un compte Atmosphère,
				vous possédez véritablement votre identité et vos données&nbsp;:
			</p>
			<ul>
				<li>
					<strong>Vous possédez votre identité</strong>&nbsp;: Votre identifiant permanent vous appartient, et vous pouvez
					utiliser un nom de domaine que vous possédez comme pseudo si vous le souhaitez
				</li>
				<li>
					<strong>Vos données sont portables</strong>&nbsp;: Les publications, abonnements ("follows"), les "likes" et
					autres contenus vivent dans <em>votre</em> stockage de données personnel
				</li>
				<li>
					<strong>Vous pouvez vous déplacer librement</strong>&nbsp;: Changez de fournisseur d'hébergement sans perdre vos
					abonnés, publications ou connexions. Cela vous permet également de choisir un fournisseur dans votre pays si
					l'emplacement de vos données est important.
				</li>
				<li>
					<strong>Plusieurs applications, une identité</strong>&nbsp;: Utilisez le même compte sur différentes
					applications construites sur le même réseau
				</li>
			</ul>
		</section>

		<section>
			<h3>Ce site web&nbsp;: le centre de contrôle de votre compte</h3>
			<p>
				Le site web sur lequel vous êtes actuellement est votre <strong>centre de gestion de compte</strong>. Ici, vous
				pouvez&nbsp;:
			</p>
			<ul>
				<li>Mettre à jour votre adresse e-mail et votre mot de passe</li>
				<li>Gérer vos données personnelles et les paramètres de sécurité</li>
				<li>Afficher et gérer les sessions actives sur tous les appareils (navigateurs où vous êtes connecté)</li>
			</ul>
			<p>
				C'est ici que vous pouvez contrôler les aspects fondamentaux de votre identité Atmosphère, indépendamment des
				aspects spécifiques liés à une application, comme par exemple le profil que vous avez sur
				<LinkExternal href={profileUrl}>Bluesky</LinkExternal>.
			</p>
			<p>
				Votre compte Atmosphère est actuellement hébergé par <CustomizationName />, l'un des nombreux fournisseurs
				d'hébergement du réseau Atmosphère. Vous pouvez à tout moment changer de fournisseur sans perdre votre compte,
				votre identité ou vos données.
			</p>
		</section>

		<section>
			<h3>En savoir plus</h3>
			<p>Vous voulez en savoir plus sur la technologie et le réseau derrière votre compte Atmosphère ?</p>
			<ul>
				<li>
					<LinkExternal href="https://bsky.social"
						><strong>Bluesky Social</strong>&nbsp;: Informations générales sur le réseau</LinkExternal
					>
				</li>
				<li>
					<LinkExternal href="https://atproto.com"
						><strong>AT Protocol</strong>&nbsp;: Documentation technique pour les développeurs</LinkExternal
					>
				</li>
			</ul>
		</section>
	</div>
{:else}
	<div class="prose prose-sm prose-app max-w-none">
		<section>
			<Trans
				message="<0>What is an Atmosphere account?</0><1>An <2>Atmosphere account</2> is your personal identity on the Atmosphere. Think of it as a digital passport that you truly own, not locked to any single app or company.</1>"
				components={{ 0: h2, 1: p, 2: strong }}
			/>
		</section>

		<section>
			<Trans
				message={'<0>Use it across multiple apps</0><1>Your Atmosphere account works with the <2>Bluesky Social App</2> and any other social apps built on the same network.</1><3>Just like you can use the same email address to sign into different websites, your Atmosphere account lets you sign into different social apps while keeping the same identity, connections, and content.</3><4>When you see options to log in with an Atmosphere account or "internet handle" on other apps, you can use your existing account <5><6/></5> instead of creating a new one.</4>'}
				components={{ 0: h3, 1: p, 2: bskyApp, 3: p, 4: p, 5: strongNowrap, 6: accountIdentifier }}
			/>
		</section>

		<section>
			<Trans
				message="<0>What makes it special</0><1>The key difference: your data isn't trapped in any one app. Unlike traditional social media accounts, where your data belongs to the platform, with an Atmosphere account you genuinely own your identity and data:</1><2><3><4>You own your identity</4>: Your username (handle) and permanent ID belong to you</3><5><6>Your data is portable</6>: Posts, follows, and content live in your personal data storage, not locked in an app's database</5><7><8>You can move freely</8>: Switch hosting providers without losing your followers, posts, or connections. This also lets you choose a provider in your country if it matters where your data is stored.</7><9><10>Multiple apps, one identity</10>: Use the same account across different apps built on the same network</9></2>"
				components={{ 0: h3, 1: p, 2: ul, 3: li, 4: strong, 5: li, 6: strong, 7: li, 8: strong, 9: li, 10: strong }}
			/>
		</section>

		<section>
			<Trans
				message="<0>This website: your account control center</0><1>The website you're on right now is your <2>account management hub</2>. Here you can:</1><3><4>Update your email address and password</4><5>Manage your personal data and security settings</5><6>View and manage active sessions across devices (browsers where you're signed in)</6></3><7>This place is where you control the fundamental aspects of your Atmosphere identity, independently of any app-specific details like the profile you have on the <8>Bluesky social app</8>.</7><9>Your Atmosphere account is currently hosted by <10/>, one of many hosting providers in the Atmosphere network. You can switch to a different one at any time without losing your account, identity, or data.</9>"
				components={{ 0: h3, 1: p, 2: strong, 3: ul, 4: li, 5: li, 6: li, 7: p, 8: bskyProfile, 9: p, 10: customizationName }}
			/>
		</section>

		<section>
			<Trans
				message="<0>Learn more</0><1>Want to learn more about the technology and network behind your Atmosphere account?</1>"
				components={{ 0: h3, 1: p }}
			/>
			<ul>
				<li>
					<Trans message="<0>Bluesky Social</0>: General information about the network" components={{ 0: bskySocial }} />
				</li>
				<li>
					<Trans message="<0>AT Protocol</0>: Technical documentation for developers" components={{ 0: atproto }} />
				</li>
			</ul>
		</section>
	</div>
{/if}
