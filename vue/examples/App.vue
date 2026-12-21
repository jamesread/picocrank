<template>
	<Navigation ref="navigation">
		<AppShell>
			<template #header>
				<Navigation ref="topBarNavigation">
					<Header
						:username="headerUsername"
						:login-route="headerLoginRoute"
						@toggleSidebar="toggleSidebar"
						@logoClick="goToIndex"
						@userClick="goToUserDetails"
						title="PicoCrank"
						:logoUrl="logoUrl"
						:sidebarEnabled="sidebarEnabled"
						:navigation="navigation"
						:topBarNavigation="topBarNavigation"
						:topBarEnabled="topBarEnabled"
						:showBranding="brandingEnabled"
						:breadcrumbs="breadcrumbsEnabled"
						:themeToggleEnabled="themeToggleEnabled"
					>
						<template #toolbar>
							<ExampleHeaderThemeSwitcher
								v-if="themeSwitcherEnabled"
								:include-supplemental-themes="includeSupplementalThemes"
							/>
							<QuickSearch
								v-if="quickSearchEnabled"
								ref="quickSearchRef"
								placeholder="Search items..."
								:search-fields="['title', 'name', 'description', 'category']"
								:max-results="15"
								:fetch-results="dummySearchFetchEnabled ? dummyFetchResults : null"
							/>
						</template>
					</Header>
				</Navigation>
			</template>

			<template #sidebar>
				<Sidebar v-if="sidebarEnabled" ref="sidebar" />
			</template>

			<template #banners>
				<NotificationBlock
					v-if="bannerEnabled"
					type="warning"
					role="status"
					message="An example application banner."
				/>
				<NotificationBlock
					v-for="banner in appBanners"
					:key="banner.id"
					v-bind="banner.props"
					:dismissible="banner.dismissible"
					@dismiss="dismissAppBanner(banner.id)"
				/>
			</template>

			<router-view />

			<template v-if="footer.enabled" #footer>
				<span v-if="footer.projectLink"><a href="https://github.com/jamesread/picocrank">PicoCrank</a></span>
				<span v-if="footer.version">Version: 1.2.3</span>
				<span v-if="footer.newVersion"><a href="https://github.com/jamesread/picocrank/releases">New version available: 1.3.0</a></span>
				<span v-if="footer.docsLink"><a href="https://github.com/jamesread/picocrank/tree/main/docs">Documentation</a></span>
				<span v-if="footer.sourceLink"><a href="https://github.com/jamesread/picocrank">Source code</a></span>
				<span v-if="footer.copyright">&copy; {{ currentYear }} Example Org</span>
			</template>
		</AppShell>
	</Navigation>

	<NotificationPopups />
</template>

<script setup>
	import { ref, reactive, onMounted, provide, watch } from 'vue';
	import { useRouter } from 'vue-router';
	import { UserIcon } from '@hugeicons/core-free-icons'

	import AppShell from './../components/AppShell.vue'
	import QuickSearch from './../components/QuickSearch.vue'
	import ExampleHeaderThemeSwitcher from './ExampleHeaderThemeSwitcher.vue'
	import Navigation from './../components/Navigation.vue'
	import NotificationBlock from './../components/NotificationBlock.vue'
	import NotificationPopups from './../components/NotificationPopups.vue'
	import '../../styles.css'
	import '../composables/useTheme.js'
	import { initCustomTheme } from '../composables/useCustomTheme.js'
	import { examplePeople } from '../data/examplePeople.js'
	import {
		helloWorld,
		registerSidebarNavigation,
		registerTopBarNavigation,
	} from '../data/navSectionHubs.js'
	import logoUrl from '/logo.png';

	const router = useRouter();
	const quickSearchRef = ref(null)
	const sidebar = ref(null);
	const navigation = ref(null);
	const topBarNavigation = ref(null);
	const sidebarEnabled = ref(true);
	const brandingEnabled = ref(true);
	const bannerEnabled = ref(false);
	const quickSearchEnabled = ref(true);
	const dummySearchFetchEnabled = ref(false);
	const themeToggleEnabled = ref(true);
	const themeSwitcherEnabled = ref(true);
	const includeSupplementalThemes = ref(true);
	const topBarEnabled = ref(false);
	const breadcrumbsEnabled = ref(true);
	const headerUsername = ref('tester');
	const headerLoginRoute = { name: 'Login' };

	// Footer elements, toggled from the Page structure example.
	const footer = reactive({
		enabled: true,
		projectLink: true,
		version: false,
		newVersion: false,
		docsLink: false,
		sourceLink: false,
		copyright: false,
	});
	const currentYear = new Date().getFullYear();

	const { discoverThemes } = initCustomTheme({ includeSupplementalThemes: true });

	function toggleSidebar() {
		if (sidebar.value) {
			sidebar.value.toggle();
		}
	}

	function goToIndex() {
		router.push({ name: 'Welcome' });
	}

	function goToUserDetails() {
		router.push({ name: 'UserDetails' });
	}

	function toggleSidebarEnabled() {
		sidebarEnabled.value = !sidebarEnabled.value;
	}

	function toggleBrandingEnabled() {
		brandingEnabled.value = !brandingEnabled.value;
	}

	function toggleBannerEnabled() {
		bannerEnabled.value = !bannerEnabled.value;
	}

	// Application banners shown in AppShell's banners slot. Pages add them through
	// the injected 'appBanners' API; see AppShellExample.vue.
	const appBanners = ref([]);
	let nextAppBannerId = 1;

	// Skip ids already in use, so a generated id never replaces a banner that was
	// given that id explicitly.
	function generateAppBannerId() {
		let candidate;
		do {
			candidate = `app-banner-${nextAppBannerId++}`;
		} while (appBanners.value.some((b) => b.id === candidate));
		return candidate;
	}

	function showAppBanner({ id, dismissible = false, ...props }) {
		const bannerId = id ?? generateAppBannerId();
		const banner = { id: bannerId, dismissible, props };
		const existing = appBanners.value.findIndex((b) => b.id === bannerId);

		if (existing === -1) {
			appBanners.value = [...appBanners.value, banner];
		} else {
			appBanners.value = appBanners.value.map((b, i) => (i === existing ? banner : b));
		}

		return bannerId;
	}

	function dismissAppBanner(id) {
		appBanners.value = appBanners.value.filter((banner) => banner.id !== id);
	}

	function clearAppBanners() {
		appBanners.value = [];
	}

	function toggleQuickSearchEnabled() {
		quickSearchEnabled.value = !quickSearchEnabled.value;
	}

	function toggleDummySearchFetchEnabled() {
		dummySearchFetchEnabled.value = !dummySearchFetchEnabled.value;
	}

	function toggleThemeToggleEnabled() {
		themeToggleEnabled.value = !themeToggleEnabled.value;
	}

	function toggleThemeSwitcherEnabled() {
		themeSwitcherEnabled.value = !themeSwitcherEnabled.value;
	}

	function toggleTopBarEnabled() {
		topBarEnabled.value = !topBarEnabled.value;
	}

	function toggleBreadcrumbsEnabled() {
		breadcrumbsEnabled.value = !breadcrumbsEnabled.value;
	}

	function setHeaderUsername(username) {
		headerUsername.value = username;
	}

	async function dummyFetchResults(_query, { signal } = {}) {
		await new Promise((resolve, reject) => {
			const timer = setTimeout(resolve, 1500)
			if (!signal) {
				return
			}
			const onAbort = () => {
				clearTimeout(timer)
				reject(new DOMException('Aborted', 'AbortError'))
			}
			if (signal.aborted) {
				onAbort()
				return
			}
			signal.addEventListener('abort', onAbort, { once: true })
		})
		return []
	}

	function registerQuickSearchItems() {
		if (!quickSearchRef.value) {
			return
		}

		quickSearchRef.value.addItem({
			id: 'hello-world',
			title: 'Hello World',
			name: 'hello-world',
			description: 'This is a test item',
			category: 'Actions',
			type: 'callback',
			callback: helloWorld
		})

		for (const person of examplePeople) {
			quickSearchRef.value.addItem({
				id: `person-${person.name}`,
				title: person.name,
				name: person.name,
				description: `${person.city} · age ${person.age}`,
				category: 'People',
				type: 'route',
				path: `/view-item/${encodeURIComponent(person.name)}`,
				icon: UserIcon,
			})
		}
	}

	// Provide sidebar, QuickSearch, TopBar, and breadcrumbs state and toggle functions for child components
	provide('sidebarEnabled', sidebarEnabled);
	provide('toggleSidebarEnabled', toggleSidebarEnabled);
	provide('brandingEnabled', brandingEnabled);
	provide('toggleBrandingEnabled', toggleBrandingEnabled);
	provide('bannerEnabled', bannerEnabled);
	provide('toggleBannerEnabled', toggleBannerEnabled);
	provide('appBanners', {
		banners: appBanners,
		show: showAppBanner,
		dismiss: dismissAppBanner,
		clear: clearAppBanners,
	});

	provide('quickSearchEnabled', quickSearchEnabled);
	provide('toggleQuickSearchEnabled', toggleQuickSearchEnabled);
	provide('dummySearchFetchEnabled', dummySearchFetchEnabled);
	provide('toggleDummySearchFetchEnabled', toggleDummySearchFetchEnabled);
	provide('themeToggleEnabled', themeToggleEnabled);
	provide('toggleThemeToggleEnabled', toggleThemeToggleEnabled);
	provide('themeSwitcherEnabled', themeSwitcherEnabled);
	provide('toggleThemeSwitcherEnabled', toggleThemeSwitcherEnabled);
	provide('topBarEnabled', topBarEnabled);
	provide('toggleTopBarEnabled', toggleTopBarEnabled);
	provide('breadcrumbsEnabled', breadcrumbsEnabled);
	provide('toggleBreadcrumbsEnabled', toggleBreadcrumbsEnabled);
	provide('headerUsername', headerUsername);
	provide('setHeaderUsername', setHeaderUsername);
	provide('footer', footer);

	watch(quickSearchRef, (quickSearch) => {
		if (quickSearch) {
			registerQuickSearchItems()
		}
	})

	onMounted(() => {
		discoverThemes()

		registerSidebarNavigation(navigation.value, { onHelloWorld: helloWorld })
		registerTopBarNavigation(topBarNavigation.value)

		registerQuickSearchItems()
	});

</script>
